async function loadInitialData(){
    if(!localStorage.getItem("appData")){
        const response = await fetch("data/appData.json");
        const defaultData = await response.json();
        localStorage.setItem("appData",JSON.stringify(defaultData));
        console.log("Default JSON loaded to local Storage");
        
    }
}
loadInitialData();