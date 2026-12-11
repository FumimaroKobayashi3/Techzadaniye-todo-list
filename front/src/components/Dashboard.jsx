import { useState, useEffect } from "react"

export default function Dashboard({ SetScreen }) {
    const [stats, setStats] = useState({
        total_tasks: 0,
        active_tasks: 0,
        completed_tasks: 0
    })
    const [serverStatus, setServerStatus] = useState("Проверка...")

    function loadStats() {
        fetch("/api/stats")
            .then(res => res.json())
            .then(data => setStats(data))
            .catch(err => console.log("Ошибка загрузки статистики:", err))
    }

    function checkServer() {
        fetch("/api/ping")
            .then(res => res.json())
            .then(data => {
                if (data.status === "ok") {
                    setServerStatus(data.message)
                } else {
                    setServerStatus("Ошибка ответа сервера")
                }
            })
            .catch(() => setServerStatus("Оффлайн"))
    }

    useEffect(() => {
        loadStats()
        checkServer()
    }, [])

    let progressPercent = "0"
    if (stats.total_tasks > 0) {
        progressPercent = ((stats.completed_tasks / stats.total_tasks) * 100).toFixed(0)
    }

    const progressMax = stats.total_tasks > 0 ? stats.total_tasks : 1

    return (
        <div className="panel-card">
            <h3>Сводка и прогресс</h3>
            <p className="panel-subtitle">Общая статистика выполнения задач в базе SQLite</p>

            <div className="dashboard-grid">
                <div className="stat-card">
                    <h4>Прогресс выполнения</h4>
                    <p className="stat-number">{progressPercent}%</p>
                    <progress
                        value={stats.completed_tasks}
                        max={progressMax}
                        className="progress-bar-container"
                    />
                </div>

                <div className="stat-card">
                    <h4>Активных задач</h4>
                    <p className="stat-number">{stats.active_tasks} шт.</p>
                    <button
                        type="button"
                        className="primary-button"
                        onClick={() => SetScreen("TaskManager")}
                    >
                        Открыть список
                    </button>
                </div>

                <div className="stat-card">
                    <h4>Выполнено задач</h4>
                    <p className="stat-number stat-success">{stats.completed_tasks} из {stats.total_tasks}</p>
                    <button
                        type="button"
                        className="secondary-button"
                        onClick={() => SetScreen("CompletedTasks")}
                    >
                        Открыть выполненные
                    </button>
                </div>
            </div>

            <div className="server-status-box">
                <div>
                    <strong>Статус хранилища SQLite:</strong> <span>{serverStatus}</span>
                </div>
                <button type="button" className="secondary-button" onClick={checkServer}>
                    Проверить связь
                </button>
            </div>
        </div>
    )
}
