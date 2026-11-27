const carousel = document.querySelector("#carousel");

if (carousel) {
    carousel.innerHTML += carousel.innerHTML;
}

const menuBtn = document.getElementById("menuBtn");
const mainMenu = document.getElementById("mainMenu");
const menuTop = document.getElementById("menuTop");
const menuDiv = document.getElementById("menuDiv");
const menuItem1 = document.getElementById("menuItem1");
const menuItem2 = document.getElementById("menuItem2");
const mainDesktop = document.getElementById("mainDesktop");
const buttonMenu = document.getElementById("buttonMenu");
const exitButton = document.getElementById("exitButton");
const upBtnz = document.getElementById("upBtnz");
const downBtnz = document.getElementById("downBtnz");

upBtnz.disabled = true;
upBtnz.style.opacity = ".3";
let idk = true;



exitButton.addEventListener("click", () => {

    // Close the menu animation
    mainMenu.classList.remove(
        "showMenu",
        "moveUpMore",
        "moveUpMoreMore"
    );

    // Restore the desktop scrolling
    mainDesktop.style.overflow = "";

    // Wait until the closing animation finishes
    setTimeout(() => {
        
        // Reset menu elements
        menuTop.classList.remove("moveUpMore2", "shrink", "scrolled");

        menuItem1.classList.remove("goUp", "upNextBtn");
        menuItem2.classList.remove("downNextBtn");

        buttonMenu.classList.remove("goingUp");
        exitButton.classList.remove("upUp");

        menuDiv.classList.remove("exitUp");
        menuDiv.style.display = "block";
        // Reset navigation buttons
        idk = true;

        upBtnz.disabled = true;
        upBtnz.style.opacity = ".3";

        downBtnz.disabled = false;
        downBtnz.style.opacity = "1";
    }, 850);

});

upBtnz.addEventListener("click", () => {
    if(!idk){
        upBtnz.disabled = true;
        upBtnz.style.opacity = ".3";
        downBtnz.disabled = false;
        downBtnz.style.opacity = "1";
        idk = true;

        setTimeout(function() {
            menuItem1.classList.remove("upNextBtn");
            menuItem2.classList.remove("downNextBtn");
            
        }, 150); 
    }
});

downBtnz.addEventListener("click", () => {
    if(idk){
        upBtnz.disabled = false;
        upBtnz.style.opacity = "1";
        downBtnz.disabled = true;
        downBtnz.style.opacity = ".3";
        idk = false;

        setTimeout(function() {
            menuItem1.classList.add("upNextBtn");
            menuItem2.classList.add("downNextBtn");
        }, 150); 
    }
    
});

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
        buttonMenu.classList.add("goingUp")
        exitButton.classList.add("upUp")
    }, 2300);  
});

document.querySelectorAll(".commentBox p").forEach(p => {
    const lineHeight = parseFloat(getComputedStyle(p).lineHeight);

    if (p.scrollHeight > lineHeight * 2) {
        p.style.fontSize = "12px";
    }
});
function smoothScrollTo(target, duration = 1500) {
    const startPosition = window.scrollY;
    const targetPosition = target.getBoundingClientRect().top + window.scrollY - 20;
    const distance = targetPosition - startPosition;
    let startTime = null;

    function animation(currentTime) {
        if (startTime === null) startTime = currentTime;

        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);

        const ease = progress < 0.5
            ? 4 * progress * progress * progress
            : 1 - Math.pow(-2 * progress + 2, 3) / 2;

        window.scrollTo(0, startPosition + distance * ease);

        if (progress < 1) {
            requestAnimationFrame(animation);
        }
    }

    requestAnimationFrame(animation);
}

document.querySelectorAll('#navItem a[href^="#"], #loc a[href^="#"]').forEach(link => {
    link.addEventListener("click", function(e) {
        e.preventDefault();

        // If Menu is clicked, open the menu
        if (this.id === "navMenuLink") {
            menuBtn.click();
            return;
        }

        // Otherwise, smoothly scroll to the section
        const target = document.querySelector(this.getAttribute("href"));

        if (target) {
            smoothScrollTo(target, 1500);
        }
    });
});