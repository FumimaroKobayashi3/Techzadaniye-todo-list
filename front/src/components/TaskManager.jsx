import { useState, useEffect } from "react"

export default function TaskManager() {
    const [tasksList, setTasksList] = useState([])
    const [taskTitle, setTaskTitle] = useState("")
    const [priority, setPriority] = useState("Обычный")
    const [selectedFilter, setSelectedFilter] = useState("ALL")
    const [statusMessage, setStatusMessage] = useState("")

    function loadTasks() {
        fetch("/api/tasks")
            .then(res => res.json())
            .then(data => {
                if (Array.isArray(data)) {
                    setTasksList(data)
                }
            })
            .catch(err => console.log("Ошибка загрузки задач:", err))
    }

    useEffect(() => {
        loadTasks()
    }, [])

    function handleCreateTask(e) {
        e.preventDefault()
        const cleanTitle = taskTitle.trim()

        if (!cleanTitle) {
            setStatusMessage("Введите название задачи")
            return
        }

        fetch("/api/tasks", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                title: cleanTitle,
                priority: priority
            })
        })
            .then(res => res.json())
            .then(data => {
                if (data.status === "ok") {
                    setTaskTitle("")
                    setPriority("Обычный")
                    setStatusMessage("")
                    loadTasks()
                } else {
                    setStatusMessage(data.message || "Ошибка добавления")
                }
            })
            .catch(() => setStatusMessage("Сервер недоступен"))
    }

    function completeTask(taskId) {
        fetch(`/api/tasks/complete/${taskId}`, {
            method: "POST"
        })
            .then(() => loadTasks())
            .catch(err => console.log("Ошибка обновления статуса:", err))
    }

    function removeTask(taskId) {
        fetch(`/api/tasks/${taskId}`, {
            method: "DELETE"
        })
            .then(() => loadTasks())
            .catch(err => console.log("Ошибка удаления задачи:", err))
    }

    // Фильтрация задач по статусу
    const filteredTasks = tasksList.filter(task => {
        if (selectedFilter === "ACTIVE") {
            return task.IsCompleted === 0
        }
        if (selectedFilter === "COMPLETED") {
            return task.IsCompleted === 1
        }
        return true
    })

    const activeCount = tasksList.filter(t => t.IsCompleted === 0).length
    const completedCount = tasksList.filter(t => t.IsCompleted === 1).length

    // Подготовка сообщения валидации
    let statusMessageElement = null
    if (statusMessage !== "") {
        statusMessageElement = <p className="form-error">{statusMessage}</p>
    }

    // Подготовка строк списка задач
    let tableRowsElement = null
    if (filteredTasks.length === 0) {
        tableRowsElement = (
            <tr>
                <td colSpan="5" className="empty-cell">Задач в этом разделе пока нет</td>
            </tr>
        )
    } else {
        tableRowsElement = filteredTasks.map(task => {
            const isDone = task.IsCompleted === 1

            let priorityClass = "priority-badge priority-normal"
            if (task.Priority === "Высокий") {
                priorityClass = "priority-badge priority-high"
            } else if (task.Priority === "Низкий") {
                priorityClass = "priority-badge priority-low"
            }

            let completeActionElement = null
            if (!isDone) {
                completeActionElement = (
                    <button
                        type="button"
                        className="complete-button"
                        onClick={() => completeTask(task.TaskID)}
                    >
                        Выполнено
                    </button>
                )
            }

            return (
                <tr key={task.TaskID} className={isDone ? "task-row-completed" : ""}>
                    <td className="checkbox-cell">
                        <input
                            type="checkbox"
                            className="task-checkbox"
                            checked={isDone}
                            disabled={isDone}
                            onChange={() => completeTask(task.TaskID)}
                            aria-label={`Отметить задачу ${task.Title}`}
                        />
                    </td>
                    <td>
                        <span className={isDone ? "task-title task-title-done" : "task-title"}>
                            {task.Title}
                        </span>
                    </td>
                    <td>
                        <span className={priorityClass}>{task.Priority}</span>
                    </td>
                    <td className="date-cell">{task.CreatedAt}</td>
                    <td className="actions-cell">
                        {completeActionElement}
                        <button
                            type="button"
                            className="danger-button"
                            onClick={() => removeTask(task.TaskID)}
                        >
                            Удалить
                        </button>
                    </td>
                </tr>
            )
        })
    }

    return (
        <div className="panel-card">
            <h3>Управление задачами</h3>

            <form onSubmit={handleCreateTask} className="task-create-form">
                <input
                    type="text"
                    className="task-input"
                    placeholder="Что нужно сделать?"
                    value={taskTitle}
                    onChange={e => setTaskTitle(e.target.value)}
                />
                <select
                    className="priority-select"
                    value={priority}
                    onChange={e => setPriority(e.target.value)}
                >
                    <option value="Низкий">Низкий приоритет</option>
                    <option value="Обычный">Обычный приоритет</option>
                    <option value="Высокий">Высокий приоритет</option>
                </select>
                <button type="submit" className="primary-button">
                    + Добавить задачу
                </button>
            </form>

            {statusMessageElement}

            <div className="filter-bar">
                <span className="filter-label">Фильтр:</span>
                <button
                    type="button"
                    className={selectedFilter === "ALL" ? "filter-btn active-filter" : "filter-btn"}
                    onClick={() => setSelectedFilter("ALL")}
                >
                    Все ({tasksList.length})
                </button>
                <button
                    type="button"
                    className={selectedFilter === "ACTIVE" ? "filter-btn active-filter" : "filter-btn"}
                    onClick={() => setSelectedFilter("ACTIVE")}
                >
                    В работе ({activeCount})
                </button>
                <button
                    type="button"
                    className={selectedFilter === "COMPLETED" ? "filter-btn active-filter" : "filter-btn"}
                    onClick={() => setSelectedFilter("COMPLETED")}
                >
                    Выполненные ({completedCount})
                </button>
            </div>

            <div className="table-wrapper">
                <table className="tasks-table">
                    <thead>
                        <tr>
                            <th>Статус</th>
                            <th>Задача</th>
                            <th>Приоритет</th>
                            <th>Создана</th>
                            <th>Действия</th>
                        </tr>
                    </thead>
                    <tbody>
                        {tableRowsElement}
                    </tbody>
                </table>
            </div>
        </div>
    )
}
