#!/bin/bash
set -euo pipefail

cd "$(dirname "$0")"

PORT="${PORT:-8765}"
LOG="${TMPDIR:-/tmp}/nashi-korni-local-server.log"

if ! command -v python3 >/dev/null 2>&1; then
  echo "Не найден Python 3. Для локального запуска нужен Python 3."
  echo "Установите Python 3 и повторно откройте этот файл."
  read -r -p "Нажмите Enter, чтобы закрыть окно..."
  exit 1
fi

python3 -m http.server "$PORT" --bind 127.0.0.1 >"$LOG" 2>&1 &
SERVER_PID=$!

cleanup() {
  kill "$SERVER_PID" 2>/dev/null || true
}
trap cleanup EXIT

sleep 1
if ! kill -0 "$SERVER_PID" 2>/dev/null; then
  echo "Не удалось запустить локальный сервер. Подробности:"
  cat "$LOG"
  read -r -p "Нажмите Enter, чтобы закрыть окно..."
  exit 1
fi

open "http://127.0.0.1:$PORT/"

echo ""
echo "Сайт открыт в браузере: http://127.0.0.1:$PORT/"
echo "Оставьте это окно Терминала открытым."
echo "Для остановки сервера нажмите Ctrl+C."

wait "$SERVER_PID"
