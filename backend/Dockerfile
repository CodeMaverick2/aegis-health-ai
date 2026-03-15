FROM python:3.12-slim

WORKDIR /app

# Install build tools (needed by some Python packages)
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    && rm -rf /var/lib/apt/lists/*

# Install Python dependencies first (separate layer — cached unless requirements change)
COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy backend source
COPY backend/ .

# Copy seed script (lives at project root scripts/ directory)
COPY scripts/ /app/scripts/

# Train ML models at build time so the image is ready immediately
RUN python ml/train.py

# SQLite DB is stored at /data/aegis.db (mounted volume from docker-compose)
# To seed demo data after first start:
#   docker compose exec backend python scripts/seed_demo.py

EXPOSE 8000

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
