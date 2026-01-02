let selectedDate = null;
let currentDate = new Date();

function getCalendarEvents(){
    const data = getAppData();
    return data.calendarEvents || {};
}

function saveCalendarEvents(events){
    const data = getAppData();
    data.calendarEvents = events;
    saveAppData(data);
}

function getTasks(){
    const data = getAppData();
    return data.tasks || [];
}

document.addEventListener("DOMContentLoaded",() => {
    renderCalendar();

    document.getElementById("prevMonth").addEventListener("click",() => {
        currentDate.setMonth(currentDate.getMonth()-1);
        renderCalendar();
    });

    document.getElementById("nextMonth").addEventListener("click",() => {
        currentDate.setMonth(currentDate.getMonth()+1);
        renderCalendar();
    })

    document.getElementById("saveEventBtn").addEventListener("click",saveEvent);

})

function highlightSelectedDate(){
    document.querySelectorAll(".calendar-day").forEach(day => {
        day.classList.remove("selected");
    });

    const cells = document.querySelectorAll(".calendar-day");
    cells.forEach(cell => {
        if(cell.textContent && selectedDate?.endsWith(`-${cell.textContent.padStart(2,"0")}`)){
            cell.classList.add("selected");
        }
    })
}

function showEventForm(){
    const box = document.getElementById("eventBox");
    const title = document.getElementById("eventDateTitle");

    box.style.display = "block";
    title.textContent = `Events on ${selectedDate}`;
}

function saveEvent(){
    const input = document.getElementById("eventInput");
    const text = input.value.trim();

    if(!text || !selectedDate)
        return;

    const events = getCalendarEvents();

    if(!events[selectedDate]){
        events[selectedDate]=[];
    }

    events[selectedDate].push(text);
    saveCalendarEvents(events);

    input.value="";
    renderCalendar();
    highlightSelectedDate();
    renderEventList();
}

function showTasksForDate(date){
    const box = document.getElementById("calendarTasksBox");
    const title = document.getElementById("tasksDateTitle");
    const list = document.getElementById("tasksList");

    const tasks = getTasks().filter(
        task => task.date === date);

    box.style.display = "block";
    title.textContent = `Tasks on ${date}`;
    list .innerHTML="";

    if(tasks.length === 0){
        list.innerHTML = "<li>No tasks for this day </li>";
        return;
    }

    tasks.forEach(task => {
        const li = document.createElement("li");
        li.textContent = task.title;
        if(task.completed){
            li.style.textDecoration = "line-through";
            li.style.opacity = "0.6";
        }
        list.appendChild(li);
    })
}

function deleteCalenderEvent(index){
    const events = getCalendarEvents();

    if(!events[selectedDate])
        return;
    
    events[selectedDate].splice(index,1);

    if(events[selectedDate].length === 0){
        delete events[selectedDate];
    }

    saveCalendarEvents(events);

    renderCalendar();
    renderEventList();
}

function renderEventList(){
    const list = document.getElementById("eventList");
    const events = getCalendarEvents();

    list.innerHTML = "";

    if(!events[selectedDate] || events[selectedDate].length === 0){
        list.innerHTML = "<li>No events</li>";
        return;
    }

   
    events[selectedDate].forEach((event,index)=>{
        const li = document.createElement("li");
        li.innerHTML =`
                <span>${event}</span>
                <button id="calendarDelete" onclick = "deleteCalenderEvent(${index})">Delete</button>
        `;
        list.appendChild(li);
    })
}

function renderCalendar(){
    const grid = document.getElementById("calendarGrid");
    const monthYear = document.getElementById("monthYear");

    grid.innerHTML="";

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    monthYear.textContent = currentDate.toLocaleDateString("en-IN",{
        month:"long",
        year:"numeric"
    });

    const firstDay = new Date(year,month,1).getDay();

    const daysInMonth =new Date(year,month+1,0).getDate();

    for(let i=0;i<firstDay;i++){
        const empty = document.createElement("div");
        empty.className = "calendar-day empty";
        grid.appendChild(empty);
    }
    const events = getCalendarEvents();
    for(let day = 1;day<=daysInMonth;day++){
        const cell = document.createElement("div");
        cell.className="calendar-day";
        cell.textContent=day;

        const dateStr = `${year}-${String(month+1).padStart(2,"0")}-${String(day).padStart(2,"0")}`;

        const today = new Date();
        if(day === today.getDate() && month === today.getMonth() && year === today.getFullYear()){
            cell.classList.add("today")
        }

        
        const dateKey = `${year}-${String(month+1).padStart(2,"0")}-${String(day).padStart(2,"0")}`;

        if(events[dateKey] && events[dateKey].length > 0){
            const dot = document.createElement("span");
            dot.className="event-dot";
            cell.appendChild(dot);
        }

        cell.addEventListener("click",()=>{
            selectedDate = dateKey;
            highlightSelectedDate();
            showEventForm();
            renderEventList();
            showTasksForDate(dateKey);
        })
        
        grid.appendChild(cell);

        
    }
}