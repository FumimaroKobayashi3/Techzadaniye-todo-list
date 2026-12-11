@echo off
chcp 65001 >nul
cd /d "%~dp0"

echo === Проверка зависимостей Backend ===
cd back
if not exist "node_modules" (
    call npm install
)

echo === Инициализация базы данных SQLite ===
node initdb.js
cd ..

echo === Проверка зависимостей Frontend ===
cd front
if not exist "node_modules" (
    call npm install
)
cd ..

echo === Запуск Backend (http://localhost:8000) и Frontend (http://localhost:5173) ===
start "ToDo Backend" cmd /k "cd /d "%~dp0back" && npm start"
start "ToDo Frontend" cmd /k "cd /d "%~dp0front" && npm run dev"

timeout /t 2 /nobreak >nul
start http://localhost:5173
