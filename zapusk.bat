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

echo === Проверка зависимостей и сборка Frontend (npm run build) ===
cd front
if not exist "node_modules" (
    call npm install
)
call npm run build
cd ..

echo === Запуск Backend (http://localhost:8000) и Frontend (http://localhost:5173) ===
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":8000 " ^| findstr "LISTENING"') do taskkill /F /PID %%a >nul 2>&1
start "ToDo Backend" /d "%~dp0back" cmd /k npm start
start "ToDo Frontend" /d "%~dp0front" cmd /k npm run dev

timeout /t 2 /nobreak >nul
start http://localhost:8000
