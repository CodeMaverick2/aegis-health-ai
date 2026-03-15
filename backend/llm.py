"""
Multi-provider LLM abstraction for Aegis Health AI.

Supported providers (set LLM_PROVIDER in .env):
  - "anthropic"   → claude-sonnet-4-6       (best quality, paid)
  - "gemini"      → gemini-2.5-flash        (free tier: 250 RPD)
  - "gemini-lite" → gemini-2.5-flash-lite   (free tier: 1000 RPD, recommended for demos)
  - "openai"      → gpt-4o-mini             (paid, widely available)
"""

import json
import logging
import re
import time

logger = logging.getLogger(__name__)

# Cache the Gemini client per API key to avoid recreating on every call
_gemini_client_cache: dict = {}


def call_agent(
    system_prompt: str,
    user_content: str,
    max_tokens: int = 1500,
    temperature: float = 0.3,
) -> str:
    """
    Call the configured LLM provider and return the response text.
    Automatically selects provider based on LLM_PROVIDER env var.
    """
    from config import get_settings
    settings = get_settings()
    provider = (settings.llm_provider or "anthropic").lower()

    if provider in ("gemini", "gemini-lite"):
        return _call_gemini(system_prompt, user_content, max_tokens, temperature, settings, provider)
    elif provider == "openai":
        return _call_openai(system_prompt, user_content, max_tokens, temperature, settings)
    else:
        return _call_anthropic(system_prompt, user_content, max_tokens, settings)


def _call_anthropic(system: str, user: str, max_tokens: int, settings) -> str:
    import anthropic

    client = anthropic.Anthropic(api_key=settings.anthropic_api_key)
    response = client.messages.create(
        model=settings.anthropic_model,
        max_tokens=max_tokens,
        system=system,
        messages=[{"role": "user", "content": user}],
    )
    return response.content[0].text


def _call_gemini(system: str, user: str, max_tokens: int, temperature: float, settings, variant: str) -> str:
    try:
        from google import genai
        from google.genai import types
        from google.genai.errors import ServerError, ClientError
    except ImportError:
        raise ImportError(
            "google-genai package not installed. Run: pip install google-genai"
        )

    model = settings.gemini_lite_model if variant == "gemini-lite" else settings.gemini_model

    api_key = settings.gemini_api_key
    if not api_key:
        raise ValueError("GEMINI_API_KEY is not set in .env")

    # Reuse cached client for the same API key
    if api_key not in _gemini_client_cache:
        _gemini_client_cache[api_key] = genai.Client(api_key=api_key)
    client = _gemini_client_cache[api_key]

    last_err: Exception | None = None
    for attempt in range(3):
        try:
            response = client.models.generate_content(
                model=model,
                contents=user,
                config=types.GenerateContentConfig(
                    system_instruction=system,
                    max_output_tokens=max_tokens,
                    temperature=temperature,
                ),
            )

            # response.text can be None when finish_reason is not STOP
            text = response.text
            if text is None and response.candidates:
                candidate = response.candidates[0]
                if candidate.content and candidate.content.parts:
                    text = "".join(
                        p.text for p in candidate.content.parts
                        if hasattr(p, "text") and p.text
                    )

            if text:
                return text

            raise ValueError(f"Gemini returned empty response (finish_reason={response.candidates[0].finish_reason if response.candidates else 'unknown'})")

        except ServerError as e:
            last_err = e
            logger.warning("Gemini 503/server error (attempt %d/3): %s", attempt + 1, e)
            if attempt < 2:
                time.sleep(2 ** attempt)  # 1s then 2s backoff
        except ClientError as e:
            # 429 rate limit — back off and retry, honoring the API's retryDelay hint
            if "429" in str(e) or "RESOURCE_EXHAUSTED" in str(e):
                last_err = e
                # Parse retryDelay from error body (e.g. "retryDelay': '29s'")
                import re as _re
                m = _re.search(r"retryDelay.*?'(\d+)s'", str(e))
                wait_sec = int(m.group(1)) + 2 if m else 15 * (attempt + 1)
                logger.warning(
                    "Gemini rate limit (attempt %d/3), waiting %ds: %s",
                    attempt + 1, wait_sec, str(e)[:120]
                )
                if attempt < 2:
                    time.sleep(wait_sec)
            else:
                raise

    raise last_err  # type: ignore[misc]


def _call_openai(system: str, user: str, max_tokens: int, temperature: float, settings) -> str:
    try:
        from openai import OpenAI
    except ImportError:
        raise ImportError(
            "openai package not installed. Run: pip install openai"
        )

    api_key = settings.openai_api_key
    if not api_key:
        raise ValueError("OPENAI_API_KEY is not set in .env")

    client = OpenAI(api_key=api_key)
    response = client.chat.completions.create(
        model=settings.openai_model,
        messages=[
            {"role": "system", "content": system},
            {"role": "user",   "content": user},
        ],
        max_tokens=max_tokens,
        temperature=temperature,
    )
    return response.choices[0].message.content


def strip_json_fences(text: str) -> str:
    """Remove markdown code fences from LLM JSON responses."""
    text = text.strip()
    if text.startswith("```"):
        text = re.sub(r"^```(?:json)?\s*", "", text)
        text = re.sub(r"\s*```\s*$", "", text)
    return text.strip()


def parse_json_response(text: str, fallback: dict | None = None) -> dict:
    """Parse JSON from an LLM response, stripping fences if needed.
    Returns fallback dict on parse failure instead of raising."""
    try:
        cleaned = strip_json_fences(text)
        return json.loads(cleaned)
    except (json.JSONDecodeError, ValueError) as e:
        logger.error("Failed to parse LLM JSON response: %s\nRaw text: %.300s", e, text)
        if fallback is not None:
            return fallback
        raise
