import { useState, useEffect } from "react"

export default function CompletedTasks({ SetScreen }) {
    const [completedTasks, setCompletedTasks] = useState([])

    function loadCompleted() {
        fetch("/api/tasks/completed")
            .then(res => res.json())
            .then(data => {
                if (Array.isArray(data)) {
                    setCompletedTasks(data)
                }
            })
            .catch(err => console.log("Ошибка загрузки выполненных задач:", err))
    }

    useEffect(() => {
        loadCompleted()
    }, [])

    function restoreTask(taskId) {
        fetch(`/api/tasks/toggle/${taskId}`, { method: "POST" })
            .then(() => loadCompleted())
    }

    function deleteTask(taskId) {
        fetch(`/api/tasks/${taskId}`, { method: "DELETE" })
            .then(() => loadCompleted())
    }

    function clearAllCompleted() {
        fetch("/api/tasks/completed", { method: "DELETE" })
            .then(() => loadCompleted())
    }

    let clearButtonElement = null
    if (completedTasks.length > 0) {
        clearButtonElement = (
            <button type="button" onClick={clearAllCompleted} className="danger-button">
                Очистить все выполненные
            </button>
        )
    }

    let completedRowsElement = null
    if (completedTasks.length === 0) {
        completedRowsElement = (
            <tr>
                <td colSpan="4" className="empty-cell">Выполненных задач пока нет</td>
            </tr>
        )
    } else {
        completedRowsElement = completedTasks.map(task => (
            <tr key={task.TaskID}>
                <td>
                    <span className="task-title task-title-done">{task.Title}</span>
                </td>
                <td>{task.Priority}</td>
                <td className="date-cell">{task.CreatedAt}</td>
                <td className="actions-cell">
                    <button
                        type="button"
                        className="secondary-button"
                        onClick={() => restoreTask(task.TaskID)}
                    >
                        Вернуть в работу
                    </button>
                    <button
                        type="button"
                        className="danger-button"
                        onClick={() => deleteTask(task.TaskID)}
                    >
                        Удалить
                    </button>
                </td>
            </tr>
        ))
    }

    return (
        <div className="panel-card">
            <div className="panel-header-row">
                <h3>Выполненные задачи</h3>
                {clearButtonElement}
            </div>

            <div className="table-wrapper">
                <table className="tasks-table">
                    <thead>
                        <tr>
                            <th>Задача</th>
                            <th>Приоритет</th>
                            <th>Дата создания</th>
                            <th>Действия</th>
                        </tr>
                    </thead>
                    <tbody>
                        {completedRowsElement}
                    </tbody>
                </table>
            </div>

            <div className="panel-footer">
                <button
                    type="button"
                    className="secondary-button"
                    onClick={() => SetScreen("TaskManager")}
                >
                    ← Вернуться ко всем задачам
                </button>
            </div>
        </div>
    )
}
