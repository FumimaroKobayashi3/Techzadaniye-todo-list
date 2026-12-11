export default function SideBar({ CurrentScreen, SetScreen }) {
    return (
        <aside className="sidebar-dock">
            <h4>Навигация</h4>

            <div className="sidebar-actions">
                <button
                    className={CurrentScreen === "TaskManager" ? "nav-button active-nav" : "nav-button"}
                    onClick={() => SetScreen("TaskManager")}
                >
                    ☑ Список задач
                </button>
                <button
                    className={CurrentScreen === "CompletedTasks" ? "nav-button active-nav" : "nav-button"}
                    onClick={() => SetScreen("CompletedTasks")}
                >
                    ✔ Выполненные
                </button>
                <button
                    className={CurrentScreen === "Dashboard" ? "nav-button active-nav" : "nav-button"}
                    onClick={() => SetScreen("Dashboard")}
                >
                    ▤ Статистика
                </button>
            </div>
        </aside>
    )
}
