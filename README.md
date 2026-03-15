# Aegis Health AI

> **Your proactive AI guardian — detect chronic disease risk before symptoms appear.**

Aegis Health AI is a multi-agent preventive healthcare intelligence platform. It combines clinical ML models with a coordinated pipeline of 4 specialized AI agents to predict diabetes, heart disease, and hypertension risk, generate personalized 30-day prevention plans, and alert users to urgent health concerns — all in real time.

---

## The Problem

- 750 million people have diabetes worldwide — **1 in 2 are undiagnosed**
- Heart disease kills **17.9 million people annually**
- **80% of chronic disease is preventable** with early lifestyle intervention
- Yet healthcare is entirely reactive — you see a doctor *after* symptoms appear

Aegis puts clinical-grade preventive intelligence in everyone's pocket, for free.

---

## Features

| Feature | Description |
|---|---|
| **Daily Check-In** | Log vitals, lifestyle, and symptoms in under 2 minutes |
| **ML Risk Prediction** | Real-time disease risk scores (0–100%) for diabetes, heart disease, hypertension |
| **4-Agent AI Pipeline** | Health Monitor → Risk Assessor → Intervention Planner → Alert Manager |
| **Prevention Plans** | Personalized 30-day evidence-based action plans across 5 lifestyle domains |
| **AI Health Chat** | Context-aware chat with full knowledge of your health data |
| **Risk Trend Charts** | 14-day interactive risk trajectory with longitudinal tracking |
| **4-Level Alert System** | Green → Yellow → Orange → Red urgency scoring |
| **Multi-provider AI** | Works with Gemini (free), Claude, or GPT — configurable via `.env` |

---

## Architecture

```
React Frontend (Vite + TailwindCSS)
        │  /api proxy
        ▼
FastAPI Backend
  ├── Auth (JWT)
  ├── Health Records (SQLite / SQLAlchemy)
  ├── ML Engine (scikit-learn)
  │     ├── Diabetes      — GradientBoostingClassifier  (AUC 0.84)
  │     ├── Heart Disease — RandomForestClassifier      (AUC 0.81)
  │     └── Hypertension  — LogisticRegression          (AUC 0.78)
  └── Agent Orchestrator
        ├── Agent 1: Health Monitor       — anomaly detection & trend analysis
        ├── Agent 2: Risk Assessor        — explains risk drivers from ML scores
        ├── Agent 3: Intervention Planner — builds 30-day prevention plan
        └── Agent 4: Alert Manager        — urgency scoring & patient messaging
```

---

## Quick Start

### Option A — Docker (recommended, single command)

```bash
# 1. Clone / navigate to the project
cd aegis-health-ai

# 2. Ensure backend/.env exists with your Gemini API key
#    (a free key from https://aistudio.google.com/apikey takes 30 seconds)
cp backend/.env.example backend/.env
# Edit backend/.env — add GEMINI_API_KEY=your_key_here

# 3. Build and start everything
docker compose up --build
```

| Service | URL |
|---|---|
| **App (Frontend)** | http://localhost:3000 |
| **API** | http://localhost:8000 |
| **Swagger Docs** | http://localhost:8000/docs |

Seed demo data (run once after first start):
```bash
docker compose exec backend python scripts/seed_demo.py
```

Stop:
```bash
docker compose down
```

---

### Option B — Local Development

**Prerequisites:** Python 3.11+, Node.js 18+

```bash
# Clone and enter the project
cd aegis-health-ai

# One-command start (handles venv, install, ML training, and both servers)
./start.sh
```

Or manually:

```bash
# Terminal 1 — Backend
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env             # then add your GEMINI_API_KEY
python ml/train.py               # train ML models (~30s, first run only)
uvicorn main:app --reload --port 8000

# Terminal 2 — Frontend
cd frontend
npm install
npm run dev

# Optional — seed demo account (run once)
cd backend
python ../scripts/seed_demo.py
```

| Service | URL |
|---|---|
| **App (Frontend)** | http://localhost:5173 |
| **API** | http://localhost:8000 |
| **Swagger Docs** | http://localhost:8000/docs |

---

## Demo Account

After seeding, log in with:

| Field | Value |
|---|---|
| Email | `demo@aegishealth.ai` |
| Password | `demo1234` |

The demo account has 14 days of health records showing a realistic risk improvement trajectory (overall risk drops from ~90% to ~47% as lifestyle habits improve over the simulated period).

---

## AI Provider Configuration

Aegis supports three LLM providers. Set `LLM_PROVIDER` in `backend/.env`:

| Provider | Value | Cost | Rate Limit |
|---|---|---|---|
| **Google Gemini Lite** ← recommended | `gemini-lite` | Free | 1,000 req/day |
| Google Gemini | `gemini` | Free | 250 req/day |
| Anthropic Claude | `anthropic` | Paid | — |
| OpenAI GPT-4o Mini | `openai` | Paid | — |

Get a free Gemini key at [aistudio.google.com/apikey](https://aistudio.google.com/apikey) — no billing required.

```env
# backend/.env
LLM_PROVIDER=gemini-lite
GEMINI_API_KEY=your_key_here
```

---

## API Reference

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| POST | `/api/auth/register` | Create account | — |
| POST | `/api/auth/login` | Sign in → JWT token | — |
| GET | `/api/auth/me` | Current user profile | ✓ |
| PATCH | `/api/auth/me` | Update profile | ✓ |
| POST | `/api/health/checkin` | Submit check-in + run ML | ✓ |
| GET | `/api/health/latest` | Latest health record | ✓ |
| GET | `/api/health/history` | Check-in history | ✓ |
| GET | `/api/health/trends` | Risk score trends (14d) | ✓ |
| POST | `/api/agents/analyze` | Run 4-agent AI pipeline | ✓ |
| GET | `/api/agents/plan` | Active prevention plan | ✓ |
| POST | `/api/agents/chat` | Chat with Aegis AI | ✓ |
| GET | `/api/agents/analysis/latest` | Latest agent analysis | ✓ |
| GET | `/api/config/provider` | Active AI provider info | — |

Full interactive docs available at `/docs` (Swagger UI) when the backend is running.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, TailwindCSS, Recharts, React Router v6 |
| UI Style | Glassmorphism — `rgba` backgrounds + `backdrop-filter: blur` |
| Backend | FastAPI, SQLAlchemy, Pydantic v2, python-jose (JWT) |
| ML Models | scikit-learn — GradientBoosting, RandomForest, LogisticRegression |
| AI / LLM | Google Gemini 2.5 Flash Lite (free) · Claude · GPT-4o Mini |
| Database | SQLite (dev) — swap `DATABASE_URL` for PostgreSQL in prod |
| Deployment | Docker + nginx (multi-stage build) |

---

## Project Structure

```
aegis-health-ai/
├── backend/
│   ├── agents/              # 4 AI agents + orchestrator
│   │   ├── health_monitor.py
│   │   ├── risk_assessor.py
│   │   ├── intervention_planner.py
│   │   ├── alert_manager.py
│   │   └── orchestrator.py
│   ├── ml/
│   │   ├── train.py         # train models from synthetic clinical data
│   │   ├── predictor.py     # inference wrapper
│   │   └── models/          # trained .pkl files (auto-generated)
│   ├── routers/             # auth, health, agents API routes
│   ├── models/              # SQLAlchemy ORM models
│   ├── schemas/             # Pydantic request/response schemas
│   ├── llm.py               # multi-provider LLM abstraction
│   ├── config.py            # settings (reads from .env)
│   ├── main.py              # FastAPI app entry point
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── pages/           # Landing, Auth, Dashboard, Checkin, Insights, Plan, Profile
│   │   ├── components/      # 11 reusable components (glassmorphism)
│   │   ├── context/         # AuthContext (JWT management)
│   │   └── lib/api.js       # Axios API client
│   └── nginx.conf           # production nginx config
├── scripts/
│   └── seed_demo.py         # seed 14-day demo trajectory
├── docker-compose.yml
├── start.sh                 # local dev one-command starter
└── README.md
```

---

## Disclaimer

Aegis Health AI is an educational tool and does not constitute medical advice. It is not a substitute for professional healthcare. Always consult a qualified healthcare professional for medical decisions.

---

*"The doctor of the future will give no medicine but will interest his patients in the care of the human frame, in diet and in the cause and prevention of disease."* — Thomas Edison
