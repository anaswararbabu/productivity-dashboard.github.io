
document.addEventListener("DOMContentLoaded",loadSettings);

function loadSettings(){
    const data = getAppData();
    document.getElementById("userNameInput").value = data.user.name || "";
    document.getElementById("darkModeToggle").checked = data.user.darkMode || false;
  applyDarkMode(data.user.darkMode);
}

function saveUserName(){
    const data = getAppData();
    data.user.name = document.getElementById("userNameInput").value.trim();
    saveAppData(data);
    alert("Name Updated");
}

document.getElementById("darkModeToggle")?.addEventListener("change",(e) => {
    const data = getAppData();
    data.user.darkMode=e.target.checked;
    saveAppData(data);
    applyDarkMode(data.user.darkMode);
});

function applyDarkMode(enabled){
    document.body.classList.toggle("dark",enabled);
}

function resetApp(){
    if(!confirm("This will delete all data.Continue?"));
    return;
    localStorage.removeItem("appData");
    location.reload();
}