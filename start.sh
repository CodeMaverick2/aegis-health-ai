#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────────
# Aegis Health AI — local development starter
# Usage: ./start.sh
# ─────────────────────────────────────────────────────────────
set -e
ROOT="$(cd "$(dirname "$0")" && pwd)"

echo "=== Aegis Health AI — Starting ==="

# ── 1. Backend ────────────────────────────────────────────────
BACKEND="$ROOT/backend"

if [ ! -f "$BACKEND/.env" ]; then
  echo "[setup] Copying .env.example → .env"
  cp "$BACKEND/.env.example" "$BACKEND/.env"
  echo "[!] Add your GEMINI_API_KEY to backend/.env then re-run."
  exit 1
fi

if [ ! -d "$BACKEND/venv" ]; then
  echo "[setup] Creating Python venv..."
  python3 -m venv "$BACKEND/venv"
fi

source "$BACKEND/venv/bin/activate"

echo "[setup] Installing backend dependencies..."
pip install -q -r "$BACKEND/requirements.txt"

if [ ! -f "$BACKEND/ml/models/diabetes_model.pkl" ]; then
  echo "[setup] Training ML models (first run only)..."
  (cd "$BACKEND" && python ml/train.py)
fi

echo "[backend] Starting on http://localhost:8000 ..."
(cd "$BACKEND" && uvicorn main:app --host 0.0.0.0 --port 8000 --reload) &
BACKEND_PID=$!

# ── 2. Frontend ───────────────────────────────────────────────
FRONTEND="$ROOT/frontend"

if [ ! -d "$FRONTEND/node_modules" ]; then
  echo "[setup] Installing frontend dependencies..."
  (cd "$FRONTEND" && npm install)
fi

echo "[frontend] Starting on http://localhost:5173 ..."
(cd "$FRONTEND" && npm run dev) &
FRONTEND_PID=$!

echo ""
echo "✓ Backend  → http://localhost:8000"
echo "✓ Frontend → http://localhost:5173"
echo "✓ API Docs → http://localhost:8000/docs"
echo ""
echo "Press Ctrl+C to stop both servers."

# Wait and forward Ctrl+C to both child processes
trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null" INT TERM
wait
