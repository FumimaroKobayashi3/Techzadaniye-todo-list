const fs = require("fs")
const path = require("path")
const { DatabaseSync } = require("node:sqlite")

// Директория хранения файла базы данных (в Docker монтируется как volume ./back/data:/app/back/data)
const DATA_DIR = process.env.DB_DIR || path.join(__dirname, "data")
if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true })
}

const DB_PATH = path.join(DATA_DIR, "Todo.db")

function initDb(dbPath = DB_PATH) {
    const dbDir = path.dirname(dbPath)
    if (!fs.existsSync(dbDir)) {
        fs.mkdirSync(dbDir, { recursive: true })
    }

    const connection = new DatabaseSync(dbPath)

    try {
        connection.exec("PRAGMA journal_mode = WAL;")
        connection.exec("PRAGMA foreign_keys = ON;")

        // Таблица задач
        connection.exec(`
            CREATE TABLE IF NOT EXISTS TASKSDB (
                TaskID INTEGER PRIMARY KEY AUTOINCREMENT,
                Title TEXT NOT NULL,
                Priority TEXT NOT NULL DEFAULT 'Обычный',
                IsCompleted INTEGER NOT NULL DEFAULT 0,
                CreatedAt TEXT DEFAULT (datetime('now', 'localtime'))
            )
        `)

        console.log(`База данных '${dbPath}' успешно инициализирована`)
    } catch (err) {
        console.error(`Ошибка при работе с SQLite: ${err.message}`)
    } finally {
        connection.close()
    }
}

if (require.main === module) {
    initDb()
}

module.exports = { initDb, DB_PATH }
