function getReminders(){
    const data = getAppData();
    return data.reminders || [];
}
function saveReminders(reminders){
    const data = getAppData();
    data.reminders = reminders;
    saveAppData(data);
}
function getUpcomingReminders(reminders){
    const now = new Date();
    return reminders.filter(r=>new Date(r.dateTime) > now && !r.completed);
}
function getPastReminders(reminders){
    const now = new Date();
    return reminders.filter(r=> r.completed || new Date(r.dateTime) < now );
}

document.addEventListener("DOMContentLoaded",() => {
    renderReminders();
    updateReminderCounts();
    document.getElementById("addReminderBtn").addEventListener("click",addReminder);
    if("Notification" in window){
        if(Notification.permission === "default"){
            Notification.requestPermission();
        }
    }
});

function addReminder(){
    const text = document.getElementById("reminderText").value.trim();
    const dateTime = document.getElementById("reminderDateTime").value;

    if(!text || !dateTime)
        return;

    const reminders = getReminders();

    reminders.push({
        id:Date.now(),
        text,
        dateTime,
        completed:false,
        notified:false,
        createdAt:new Date().toISOString()
    });

    saveReminders(reminders);

    document.getElementById("reminderText").value = "";
    document.getElementById("reminderDateTime").value = "";

    renderReminders();
    updateReminderCounts();
}

function deleteRemininder(index){
    const reminders = getReminders();
    reminders.splice(index,1);
    saveReminders(reminders);
    renderReminders();
    updateReminderCounts();
}

function checkReminderNotifications(){
    if(Notification.permission !== "granted")
        return;

    const reminders =getReminders();
    const now = new Date();

    let updated = false;

    reminders.forEach(reminder => {
        const reminderTime = new Date(reminder.dateTime);
        if(reminderTime <= now && !reminder.notified && !reminder.completed){
            new Notification("⏰Reminder",{
                body:reminder.text
                
            });
            alert(`Reminder:${reminder.text}`);
            reminder.notified = true;
            updated:true;
        }
    })
    if(updated){
        saveReminders(reminders);
        renderReminders();
    }
}
setInterval(checkReminderNotifications,60000);

function completeReminder(index){
    const reminders = getReminders();

    reminders[index].completed = true;
    reminders[index].notified = true;

    saveReminders(reminders);
    renderReminders();
    updateReminderCounts();
}

function updateReminderCounts(){
    const reminders =getReminders();
    const upcoming = getUpcomingReminders(reminders);
    const past = getPastReminders(reminders);

    document.getElementById("upcomingCount").textContent = upcoming.length;
    document.getElementById("pastCount").textContent = past.length;
}

let currentReminderFilter = "upcoming";

function applyReminderFilter(type){
    currentReminderFilter = type;
    renderReminders();
}

function renderReminders(){

    let reminders = getReminders();

    if(currentReminderFilter === "upcoming"){
        reminders = getUpcomingReminders(reminders);
    }else{
        reminders=getPastReminders(reminders);
    }
    const list = document.getElementById("reminderList");
    

    list.innerHTML="";

    if(reminders.length === 0){
        list.innerHTML = "<li>No reminders</li>";
        updateReminderCounts();
        return;
    }

    const now = new Date();

    reminders.sort((a,b) => new Date(a.dateTime) - new Date(b.dateTime))
            .forEach((reminder,index) =>{
                const li = document.createElement("li");
                const reminderTime = new Date(reminder.dateTime);
                
                const textSpan = document.createElement("span");
                textSpan.textContent = `${reminder.text} - ${reminderTime.toLocaleString()}`
                li.appendChild(textSpan);
                if(reminderTime<now && !reminder.completed){
                    li.style.color="red";
                    li.classList.add("overdue");
                }
                if(!reminder.completed){
                    const doneBtn =document.createElement("button");
                    doneBtn.textContent="Done";
                    doneBtn.className="done-btn";
                    doneBtn.onclick =()=>{
                        reminder.completed =true;
                        reminder.notified=true;

                        saveReminders(reminders);
                        renderReminders();
                    }
                    li.appendChild(doneBtn);
                }
                const deleteBtn =document.createElement("button");
                    deleteBtn.textContent="Delete";
                    deleteBtn.className="delete-btn";
                    deleteBtn.onclick =()=>deleteRemininder(index);
                    li.appendChild(deleteBtn);

                    if(reminder.completed){
                        li.classList.add("completed");
                    }
                list.appendChild(li);
            })
    updateReminderCounts();
}