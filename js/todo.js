let editingTaskId = null;
let activeDate = new Date().toISOString().split("T")[0];

function getTasks() {
    const data = getAppData();
    return data.tasks || [];
}
function saveTasks(tasks) {
    const data = getAppData();
    data.tasks = tasks;
    saveAppData(data)
}

function getTaskByDate(date) {
    return getTasks().filter(task => task.date === date);
}

document.addEventListener("DOMContentLoaded", () => {
    const today = new Date().toISOString().split("T")[0];
    const dateInput = document.getElementById("taskDate");
    if (dateInput) {
        dateInput.value = today;
    }
    const viewDateInput = document.getElementById("viewDate");
    const viewDateBtn = document.getElementById("viewDateBtn");
    if (viewDateInput) {
        viewDateInput.value = activeDate;
    }
    if (viewDateBtn) {
        viewDateBtn.addEventListener("click", () => {
            if (!viewDateInput.value)
                return;
            activeDate = viewDateInput.value;
            renderTasks();
        })
    }
    const addBtn = document.getElementById("addTaskBtn");
    if (addBtn) {
        addBtn.addEventListener("click", addTask);
    }
    const statusFilter = document.getElementById("statusFilter");
    if (statusFilter) {
        statusFilter.addEventListener("change", renderTasks);
    }
    const carryBtn = document.getElementById("carryTaskBtn");
    if (carryBtn) {
        carryBtn.addEventListener("click", carryPendingTasksToToday);
    }
    renderTasks();
})
function addTask() {
    const today = new Date().toISOString().split("T")[0];
    const titleInput = document.getElementById("taskTitle");
    const prioritySelect = document.getElementById("taskPriority");
    const dateInput = document.getElementById("taskDate")

    const title = titleInput.value.trim();
    const priority = prioritySelect.value;
    const selectedDate = dateInput?.value || today;

    if (!title) {
        alert("Title required");
        return;
    }

    const tasks = getTasks();
    if (editingTaskId) {
        const index = tasks.findIndex(t => t.id === editingTaskId);
        if (index !== -1) {
            tasks[index].title = title;
            tasks[index].priority = priority;
            tasks[index].date = selectedDate;
        }
        editingTaskId = null;
        document.getElementById("addTaskBtn").textContent = "Add Task";
    } else {
        const newTask = {
            id: Date.now(),
            title,
            priority,
            completed: false,
            date: selectedDate,
            createdAt: new Date().toISOString()
        };
        tasks.unshift(newTask);
    }

    saveTasks(tasks);

    activeDate = selectedDate;
    document.getElementById("viewDate").value = selectedDate;

    clearTaskForm();
    renderTasks();

}

function clearTaskForm() {
    document.getElementById("taskTitle").value = "";
    document.getElementById("taskPriority").value = "medium";
}
function deleteTask(id) {
    if (!confirm("Delete this task ?"))
        return;
    const tasks = getTasks();
    const updatedTasks = tasks.filter(task => task.id !== id);
    saveTasks(updatedTasks);
    renderTasks();
}

function editTask(id) {
    const tasks = getTasks();
    const task = tasks.find(t => t.id === id);
    if (!task)
        return;

    document.getElementById("taskTitle").value = task.title;
    document.getElementById("taskPriority").value = task.priority;
    document.getElementById("taskDate").value = task.date;

    editingTaskId = id;
    document.getElementById("addTaskBtn").textContent = "Update Task";

    document.querySelector(".todo-page").scrollIntoView({
        behavior: "smooth"
    })
}

function toggleTaskStatus(id) {
    const tasks = getTasks();
    const index = tasks.findIndex(task => task.id === id);
    if (index === -1)
        return;
    tasks[index].completed = !tasks[index].completed;
    saveTasks(tasks);
    renderTasks();
}

function calculateTaskStatistics() {
    const tasks = getTaskByDate(activeDate);
    return tasks.reduce((stats, task) => {
        stats.total++;
        if (task.completed) {
            stats.completed++;
        } else {
            stats.pending++;
        }

        if (task.priority === "high") {
            stats.highPriority++;
        }

        return stats;
    }, {
        total: 0,
        completed: 0,
        pending: 0,
        highPriority: 0
    })
}

function carryPendingTasksToToday() {
    const today = new Date().toISOString().split("T")[0];
    const tasks = getTasks();

    const todayDate = new Date(today);
    const pendingOldTasks = tasks.filter(task =>{
        const taskDate = new Date(task.date);
        return taskDate < todayDate && !task.completed;
    });

    if (pendingOldTasks.length === 0) {
        alert("No pending tasks to carry");
        return;
    }

    //const todayTasks = tasks.filter(task => task.date === today);
    //const todayTitles = todayTasks.map(t => t.title);

    const carriedTasks = pendingOldTasks.map(task => 
         ({
            ...task,
            id: Date.now() + Math.random(),
            date: today,
            completed: false
        }));

   /* if (carriedTasks.length === 0) {
        alert("All pending tasks already exist for today");
        return;
    }*/

    tasks.unshift(...carriedTasks);
    saveTasks(tasks);

    activeDate = today;
    document.getElementById("viewDate").value = today;

    renderTasks();

    alert(`${carriedTasks.length} task carried to today`);
}

function updateCarryButton() {
    const btn = document.getElementById("carryTaskBtn");
    if (!btn)
        return;

    const today = new Date().toISOString().split("T")[0];
    btn.disabled = activeDate === today;
}
function renderTasks() {
    const stats = calculateTaskStatistics();
    document.getElementById("totalTasks").textContent = stats.total;
    document.getElementById("pendingTasks").textContent = stats.pending;
    document.getElementById("completedTasks").textContent = stats.completed;
    document.getElementById("highPriorityTasks").textContent = stats.highPriority;
    const container = document.getElementById("taskList");
    if (!container)
        return;
    const today = new Date().toISOString().split("T")[0];

    const tasks = getTaskByDate(activeDate);
    const filter = document.getElementById("statusFilter")?.value || "all";
    let filteredTasks = tasks;

    if (filter === "completed") {
        filteredTasks = tasks.filter(task => task.completed);
    } else if (filter === "pending") {
        filteredTasks = tasks.filter(task => !task.completed)
    }
    if (!filteredTasks.length) {
        container.innerHTML = "<p>No tasks yet</p>";
        updateCarryButton();
        return;
    }

    container.innerHTML = filteredTasks.map(task => `
            <div class = "task-item ${task.priority} ${task.completed ? "done" : ""}">
            <div class ="task-left">
                <input type ="checkbox" ${task.completed ? "checked" : ""} onchange="toggleTaskStatus(${task.id})"/>
                <span class = "task-title">${task.title}</span>
                <span class = "priority ${task.priority}"></span>
                <div class ="task-actions">
                <button class ="edit-btn" onclick = "editTask(${task.id})">Edit</button>
                <button class ="delete-btn" onclick = "deleteTask(${task.id})">Delete</button>
                </div>
            </div>
            </div>
        `).join("");

    updateCarryButton();
}