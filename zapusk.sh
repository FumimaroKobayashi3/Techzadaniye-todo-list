#!/usr/bin/env bash
set -e

cd "$(dirname "$0")"

echo "=== Проверка зависимостей Backend ==="
cd back
if [ ! -d "node_modules" ]; then
    npm install
fi

echo "=== Инициализация базы данных SQLite ==="
node initdb.js
cd ..

echo "=== Проверка зависимостей и сборка Frontend (npm run build) ==="
cd front
if [ ! -d "node_modules" ]; then
    npm install
fi
npm run build
cd ..

echo "=== Запуск Backend (http://localhost:8000) и Frontend (http://localhost:5173) ==="
(cd back && npm start) &
BACK_PID=$!

trap "kill $BACK_PID 2>/dev/null || true" EXIT INT TERM

cd front
npm run dev
