fetch("navbar.html")
.then(res => res.text())
.then(html => {
    document.getElementById("navbar-container").innerHTML = html;
    const menuToggle = document.getElementById("menuToggle");
    const navLinks = document.querySelector(".nav-links");
    if(menuToggle){
        menuToggle.addEventListener("click",()=>{
            navLinks.classList.toggle("show");
        });
    }
});