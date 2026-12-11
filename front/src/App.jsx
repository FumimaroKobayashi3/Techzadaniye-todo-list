import { useState } from "react"
import SideBar from "./components/SideBar.jsx"
import TaskManager from "./components/TaskManager.jsx"
import CompletedTasks from "./components/CompletedTasks.jsx"
import Dashboard from "./components/Dashboard.jsx"
import "./components/styles.css"

export default function App() {
    const [screen, setScreen] = useState("TaskManager")

    function renderScreen() {
        if (screen === "CompletedTasks") {
            return <CompletedTasks SetScreen={setScreen} />
        }
        if (screen === "Dashboard") {
            return <Dashboard SetScreen={setScreen} />
        }
        return <TaskManager SetScreen={setScreen} />
    }

    return (
        <div className="app-container">
            <header className="app-header">
                <div>
                    <h2>Список задач</h2>
                    <span className="header-caption">Персональный менеджер задач</span>
                </div>
            </header>

            <div className="app-layout">
                <SideBar CurrentScreen={screen} SetScreen={setScreen} />

                <main className="main-content">
                    {renderScreen()}
                </main>
            </div>
        </div>
    )
}
