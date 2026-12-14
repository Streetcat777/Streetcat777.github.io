#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"

echo "========================================================"
echo "  Ascent Hour Productions - Website Launcher"
echo "========================================================"
echo

if ! command -v node >/dev/null 2>&1 || ! command -v npm >/dev/null 2>&1; then
  echo "[ERROR] Node.js and npm are required. Install Node.js LTS from https://nodejs.org/"
  exit 1
fi

if [ ! -d "node_modules" ]; then
  echo "[1/3] Installing packages (first-time setup)..."
  npm install
else
  echo "[1/3] Packages already installed."
fi

if [ ! -f ".next/BUILD_ID" ]; then
  echo "[2/3] Building production website..."
  npm run build
else
  echo "[2/3] Production build ready."
fi

PORT=3000
echo "[3/3] Starting Ascent Hour Productions on http://localhost:${PORT} ..."

(
  for _ in $(seq 1 30); do
    if curl -fsS "http://localhost:${PORT}" >/dev/null 2>&1; then
      if command -v open >/dev/null 2>&1; then
        open "http://localhost:${PORT}"
      elif command -v xdg-open >/dev/null 2>&1; then
        xdg-open "http://localhost:${PORT}"
      fi
      break
    fi
    sleep 0.5
  done
) &

exec npx next start -H 0.0.0.0 -p "${PORT}"
