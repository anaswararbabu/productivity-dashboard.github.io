function getAppData(){
    return JSON.parse(localStorage.getItem("appData"));
}
function saveAppData(data){
    localStorage.setItem("appData",JSON.stringify(data));
}