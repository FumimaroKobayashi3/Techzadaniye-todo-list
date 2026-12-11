const fs = require("fs")
const path = require("path")
const { DatabaseSync } = require("node:sqlite")
const { DB_PATH } = require("./initdb.js")

function openConnection() {
    const dbDir = path.dirname(DB_PATH)
    if (!fs.existsSync(dbDir)) {
        fs.mkdirSync(dbDir, { recursive: true })
    }
    const connection = new DatabaseSync(DB_PATH)
    connection.exec("PRAGMA journal_mode = WAL;")
    return connection
}

function formatRow(row) {
    if (!row) {
        return null
    }
    return {
        TaskID: row.TaskID,
        Title: row.Title,
        Priority: row.Priority,
        IsCompleted: row.IsCompleted,
        CreatedAt: row.CreatedAt
    }
}

// Получить все задачи
function getAllTasks() {
    const connection = openConnection()
    try {
        const stmt = connection.prepare(
            "SELECT TaskID, Title, Priority, IsCompleted, CreatedAt FROM TASKSDB ORDER BY IsCompleted ASC, TaskID DESC"
        )
        const rows = stmt.all()
        return rows.map(formatRow)
    } finally {
        connection.close()
    }
}

// Получить только выполненные задачи
function getCompletedTasks() {
    const connection = openConnection()
    try {
        const stmt = connection.prepare(
            "SELECT TaskID, Title, Priority, IsCompleted, CreatedAt FROM TASKSDB WHERE IsCompleted = 1 ORDER BY TaskID DESC"
        )
        const rows = stmt.all()
        return rows.map(formatRow)
    } finally {
        connection.close()
    }
}

// Создать новую задачу
function createTask(title, priority = "Обычный") {
    const connection = openConnection()
    try {
        const insertStmt = connection.prepare(
            "INSERT INTO TASKSDB (Title, Priority, IsCompleted) VALUES (?, ?, 0)"
        )
        const info = insertStmt.run(title, priority)

        const selectStmt = connection.prepare(
            "SELECT TaskID, Title, Priority, IsCompleted, CreatedAt FROM TASKSDB WHERE TaskID = ?"
        )
        const row = selectStmt.get(info.lastInsertRowid)
        return formatRow(row)
    } finally {
        connection.close()
    }
}

// Переключить статус выполнения задачи (0 <-> 1)
function toggleTaskStatus(taskId) {
    const connection = openConnection()
    try {
        const currentStmt = connection.prepare(
            "SELECT IsCompleted FROM TASKSDB WHERE TaskID = ?"
        )
        const currentRow = currentStmt.get(taskId)
        if (!currentRow) {
            return null
        }

        const nextState = currentRow.IsCompleted === 1 ? 0 : 1
        const updateStmt = connection.prepare(
            "UPDATE TASKSDB SET IsCompleted = ? WHERE TaskID = ?"
        )
        updateStmt.run(nextState, taskId)

        const selectStmt = connection.prepare(
            "SELECT TaskID, Title, Priority, IsCompleted, CreatedAt FROM TASKSDB WHERE TaskID = ?"
        )
        return formatRow(selectStmt.get(taskId))
    } finally {
        connection.close()
    }
}

// Удалить задачу по ID
function deleteTask(taskId) {
    const connection = openConnection()
    try {
        const stmt = connection.prepare("DELETE FROM TASKSDB WHERE TaskID = ?")
        const info = stmt.run(taskId)
        return info.changes > 0
    } finally {
        connection.close()
    }
}

// Очистить все выполненные задачи
function clearCompletedTasks() {
    const connection = openConnection()
    try {
        const stmt = connection.prepare("DELETE FROM TASKSDB WHERE IsCompleted = 1")
        const info = stmt.run()
        return info.changes
    } finally {
        connection.close()
    }
}

// Статистика по задачам для дашборда
function getTaskStats() {
    const connection = openConnection()
    try {
        const totalRow = connection.prepare("SELECT COUNT(*) AS count FROM TASKSDB").get()
        const completedRow = connection.prepare("SELECT COUNT(*) AS count FROM TASKSDB WHERE IsCompleted = 1").get()
        const activeRow = connection.prepare("SELECT COUNT(*) AS count FROM TASKSDB WHERE IsCompleted = 0").get()

        return {
            total_tasks: totalRow ? totalRow.count : 0,
            completed_tasks: completedRow ? completedRow.count : 0,
            active_tasks: activeRow ? activeRow.count : 0
        }
    } finally {
        connection.close()
    }
}

module.exports = {
    getAllTasks,
    getCompletedTasks,
    createTask,
    toggleTaskStatus,
    deleteTask,
    clearCompletedTasks,
    getTaskStats
}
