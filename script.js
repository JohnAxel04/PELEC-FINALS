const carousel = document.querySelector("#carousel");

if (carousel) {
    carousel.innerHTML += carousel.innerHTML;
}

const menuBtn = document.getElementById("menuBtn");
const mainMenu = document.getElementById("mainMenu");
const menuTop = document.getElementById("menuTop");
const menuItem1 = document.getElementById("menuItem1");
const mainDesktop = document.getElementById("mainDesktop");

menuBtn.addEventListener("click", function() {
    mainDesktop.style.overflow = "hidden";
    mainMenu.classList.add("showMenu");

    setTimeout(function() {
        mainMenu.classList.add("moveUpMore");
        menuTop.classList.add("moveUpMore2")
    }, 1200);   
    setTimeout(function() {
        mainMenu.classList.add("moveUpMoreMore");
        menuTop.classList.add("shrink");
        menuItem1.classList.add("goUp");
    }, 2300);  
});

// window.addEventListener("scroll", function() {
//     if (window.scrollY > 100) {
//         menuTop.classList.add("scrolled");
//     } else {
//         menuTop.classList.remove("scrolled");
//     }
// });