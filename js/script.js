// ----------------- Dashboard -----------------
function loadDashBoard() {
    const data = getAppData();
    if (!data) {
        return 
        console.warn("No appData found for dashboard");
    }
    const todayKey = new Date().toLocaleDateString("en-IN");
    const totalNotes = data.notes ?.length || 0;
    const today = new Date().toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });
    
    const todayTask = new Date().toISOString().split("T")[0];
    const tasks = (data.tasks || []).filter(t => t.date === todayTask);
    const totalTasks = tasks.length;
    const completedTasks =tasks.filter(t=> t.completed).length;
    const pendingTasks = totalTasks - completedTasks;
    
    const reminders = data.reminders || [];
    const now = new Date();
    let todayReminders=0;
    reminders.forEach(reminder => {
        if(reminder.completed)
            return;

        const reminderDate = new Date(reminder.dateTime);
        if(reminderDate.toDateString() === now.toDateString())
            todayReminders++;
    })

    const progressPercent = totalTasks === 0 ? 0 : Math.round((completedTasks/totalTasks) * 100);
    document.getElementById("welcomeBox").innerHTML = `
        <h2>Welcome back, <span class="username">${data.user.name}</span></h2>
        <p class="date">${today}</p>`;
    const fill = document.getElementById("taskProgressFill");
    const text = document.getElementById("taskProgressText");

    if(fill && text){
        fill.style.width = progressPercent + "%";
        text.textContent = `${progressPercent}%Completed`;
    }
    document.getElementById("statsBox").innerHTML = `
        <div class="stat-card">
            <h3>Total Notes</h3>
            <p>${totalNotes}</p>
        </div>
        <div class="stat-card">
            <h3>Pending Tasks</h3>
            <p>${pendingTasks}</p>
        </div>
        <div class="stat-card">
            <h3>Today's Reminders</h3>
            <p>${todayReminders}</p>
        </div>`;
}

// ----------------- Motivational Quote -----------------
function loadMotivation() {
    const data = getAppData();

    const quoteEl = document.querySelector(".motivation-text");
    const authorEl = document.querySelector(".motivation-author");

    if (!quoteEl || !authorEl) {
        return console.warn("Motivation elements missing in HTML");

    }

    if (!data || !data.quotes || data.quotes.length === 0) {
        console.warn("No quotes available in appData");
        quoteEl.textContent = "Stay motivated! Add quotes in your JSON.";
        authorEl.textContent = "";
        return;
    }

    // Daily quote logic
    const todayKey = new Date().toDateString();
    let dailyQuoteDate = localStorage.getItem("dailyQuoteDate");
    let index = localStorage.getItem("dailyQuoteIndex");

    if (!index || dailyQuoteDate !== todayKey) {
        index = Math.floor(Math.random() * data.quotes.length);
        localStorage.setItem("dailyQuoteIndex", index);
        localStorage.setItem("dailyQuoteDate", todayKey);
    }

    

    index = parseInt(index) % data.quotes.length;
    const parts = data.quotes[index].split("~");

    quoteEl.textContent = parts[0].trim();
    authorEl.textContent = parts[1] ? "-- " + parts[1].trim() : "";
}

// ----------------- Initialize App -----------------
async function initApp() {
    await loadInitialData();  

    const data= getAppData();

    if(data?.user?.themeColor){
        document.documentElement.style.setProperty("--theme-color",data.user.themeColor);
    }
    if(data?.user?.darkMode){
        document.body.classList.add("dark");
    }
    loadDashBoard();          
    loadMotivation();          
    
}

// Start the app
initApp();

window.addEventListener("storage",()=>{
    loadDashBoard();
})