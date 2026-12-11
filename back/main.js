const express = require("express")
const cors = require("cors")
const path = require("path")
const fs = require("fs")

const { initDb } = require("./initdb.js")
const database = require("./database.js")

// Инициализируем базу данных при старте сервера
initDb()

const app = express()
const PORT = process.env.PORT || 8000

app.use(cors())
app.use(express.json())

// Проверка связи с сервером
app.get("/api/ping", (req, res) => {
    res.json({
        status: "ok",
        message: "Онлайн (Node.js + SQLite работает)"
    })
})

// Сводная статистика задач
app.get("/api/stats", (req, res) => {
    const stats = database.getTaskStats()
    res.json(stats)
})

// Список всех задач
app.get("/api/tasks", (req, res) => {
    const tasks = database.getAllTasks()
    res.json(tasks)
})

// Список выполненных задач
app.get("/api/tasks/completed", (req, res) => {
    const tasks = database.getCompletedTasks()
    res.json(tasks)
})

// Создание новой задачи
app.post("/api/tasks", (req, res) => {
    const rawTitle = req.body && req.body.title ? String(req.body.title).trim() : ""
    const rawPriority = req.body && req.body.priority ? String(req.body.priority).trim() : "Обычный"

    if (!rawTitle) {
        return res.status(400).json({
            status: "error",
            message: "Введите текст задачи"
        })
    }

    const allowedPriorities = ["Низкий", "Обычный", "Высокий"]
    let finalPriority = "Обычный"
    if (allowedPriorities.includes(rawPriority)) {
        finalPriority = rawPriority
    }

    const created = database.createTask(rawTitle, finalPriority)
    res.status(201).json({
        status: "ok",
        message: "Задача добавлена",
        task: created
    })
})

// Отметить задачу как выполненную / вернуть в активные
app.post("/api/tasks/toggle/:id", (req, res) => {
    const taskId = Number(req.params.id)
    if (!Number.isInteger(taskId)) {
        return res.status(400).json({ status: "error", message: "Некорректный ID задачи" })
    }

    const updated = database.toggleTaskStatus(taskId)
    if (!updated) {
        return res.status(404).json({ status: "error", message: "Задача не найдена" })
    }

    res.json({
        status: "ok",
        task: updated
    })
})

// Очистить все выполненные задачи
app.delete("/api/tasks/completed", (req, res) => {
    const deletedCount = database.clearCompletedTasks()
    res.json({
        status: "ok",
        deleted: deletedCount,
        message: "Выполненные задачи очищены"
    })
})

// Удаление одной задачи
app.delete("/api/tasks/:id", (req, res) => {
    const taskId = Number(req.params.id)
    if (!Number.isInteger(taskId)) {
        return res.status(400).json({ status: "error", message: "Некорректный ID задачи" })
    }

    const deleted = database.deleteTask(taskId)
    if (!deleted) {
        return res.status(404).json({ status: "error", message: "Задача не найдена" })
    }

    res.json({
        status: "ok",
        message: "Задача удалена"
    })
})

// Раздача собранного фронтенда (для продакшена и Docker)
const frontendDist = path.resolve(__dirname, "..", "front", "dist")

if (fs.existsSync(frontendDist)) {
    app.use(express.static(frontendDist))
    app.get("/{*splat}", (req, res) => {
        res.sendFile(path.join(frontendDist, "index.html"))
    })
} else {
    app.get("/", (req, res) => {
        res.redirect("http://localhost:5173")
    })
}

// Обработка ошибок сервера в формате JSON
app.use((err, req, res, next) => {
    console.error("Ошибка сервера:", err.message)
    res.status(500).json({
        status: "error",
        message: "Внутренняя ошибка сервера: " + err.message
    })
})

app.listen(PORT, "0.0.0.0", () => {
    console.log(`Сервер запущен на http://localhost:${PORT}`)
})
