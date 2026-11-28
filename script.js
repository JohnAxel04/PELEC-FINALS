/* ======================================================================
   BJFC script
   - original page code (carousel, menu overlay, smooth scroll)
   - tablet: menu shows 2 cards per row with up/down buttons
   - tablet: hamburger panel
   - Talk to Us popup + Rate Us popup
   ====================================================================== */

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

// true when the tablet layout (tablet.css) is active
const isTablet = () => window.matchMedia("(max-width: 1023px)").matches;

upBtnz.disabled = true;
upBtnz.style.opacity = ".3";
let idk = true;

/* ---------------- TABLET MENU: 3 rows of 2 cards ----------------
   currentRow 0 = Fried Chicken + Yakulade are big
   currentRow 1 = Dirty Macha + Iced Mocha are big
   currentRow 2 = Iced Latte + Caramel Macchiato are big (+ "coming soon" text)
------------------------------------------------------------------ */
let currentRow = 0;

function setRow(n) {
    currentRow = Math.max(0, Math.min(2, n));
    mainMenu.style.setProperty("--cur", currentRow);   // tablet.css moves the rows with this number

    const atTop = currentRow === 0;
    const atBottom = currentRow === 2;

    upBtnz.disabled = atTop;
    upBtnz.style.opacity = atTop ? ".3" : "1";
    downBtnz.disabled = atBottom;
    downBtnz.style.opacity = atBottom ? ".3" : "1";
}

// 6 cards in order -> rows 0,0,1,1,2,2 (tablet.css sets the same rows)
document.querySelectorAll(".menuItemClass").forEach((card, i) => {
    // tapping a small card brings its row to the middle
    card.addEventListener("click", () => {
        const row = Math.floor(i / 2);
        if (isTablet() && row !== currentRow) {
            setRow(row);
        }
    });
});
setRow(0);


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

        // tablet: go back to the first row
        setRow(0);
    }, 850);

});

upBtnz.addEventListener("click", () => {
    if (isTablet()) {
        setRow(currentRow - 1);
        return;
    }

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
    if (isTablet()) {
        setRow(currentRow + 1);
        return;
    }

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
    mainMenu.classList.add("showMenu");               // step 1: only the bumps

    const t1 = isTablet() ? 1800 : 1200;              // step 2 delay
    const t2 = isTablet() ? 3600 : 2300;              // step 3 delay

    setTimeout(function() {
        mainMenu.classList.add("moveUpMore");         // step 2: HIGHLIGHTS grows
        menuTop.classList.add("moveUpMore2");
    }, t1);

    setTimeout(function() {
        mainMenu.classList.add("moveUpMoreMore");     // step 3: full menu
        menuTop.classList.add("shrink");              // title shrinks at the same time
        menuItem1.classList.add("goUp");
        buttonMenu.classList.add("goingUp");
        exitButton.classList.add("upUp");
    }, t2);
});

document.querySelectorAll(".commentBox p").forEach(p => {
    const lineHeight = parseFloat(getComputedStyle(p).lineHeight);

    if (p.scrollHeight > lineHeight * 2) {
        p.style.fontSize = "1.2rem";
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


/* ======================= TALK TO US POPUP ======================= */
const contactDiv = document.getElementById("contactDiv");
const talkButton = document.getElementById("talkButton");   // navbar (desktop)
const ttsButton = document.getElementById("ttsButton");     // footer
const contactExitBtn = document.getElementById("contactExitBtn");
const contactSubmit = document.getElementById("submitBtn");
const contactFields = [
    document.getElementById("contactName"),
    document.getElementById("contactEmail"),
    document.getElementById("messageContainer")
];

function openContact() {
    contactDiv.classList.add("show");
}

function closeContact() {
    contactDiv.classList.remove("show");
}

// both Talk to Us buttons open the same form
[talkButton, ttsButton].forEach(btn => btn.addEventListener("click", openContact));

contactExitBtn.addEventListener("click", closeContact);

// click the dark background to close
contactDiv.addEventListener("click", (e) => {
    if (e.target === contactDiv) closeContact();
});

// remove the red outline once the person starts typing again
contactFields.forEach(field => {
    field.addEventListener("input", () => field.classList.remove("invalid"));
});

contactSubmit.addEventListener("click", () => {
    let allGood = true;

    contactFields.forEach(field => {
        const ok = field.value.trim() !== "" && field.checkValidity();
        field.classList.toggle("invalid", !ok);
        if (!ok) allGood = false;
    });

    if (!allGood) return;

    console.log({
        name: contactFields[0].value.trim(),
        email: contactFields[1].value.trim(),
        message: contactFields[2].value.trim()
    }); // replace with your real submit (form service, backend, etc.)

    contactFields.forEach(field => (field.value = ""));
    closeContact();
});


/* ========================= RATE US POPUP ========================= */
const rateDiv = document.getElementById("rateDiv");
const rateButton = document.getElementById("rateButton");
const rateExitBtn = document.getElementById("rateExitBtn");
const rateStarsBox = document.getElementById("rateStars");
const rateStarBtns = rateStarsBox.querySelectorAll(".rateStar");
const rateSubmit = document.getElementById("rateSubmit");
let rating = 0;

function paintStars(count) {
    rateStarBtns.forEach((btn, i) => {
        const icon = btn.querySelector("i");
        icon.classList.toggle("fa-solid", i < count);
        icon.classList.toggle("fa-regular", i >= count);
    });
}

function openRate() {
    rateDiv.classList.add("show");
}

function closeRate() {
    rateDiv.classList.remove("show");
}

rateButton.addEventListener("click", openRate);
rateExitBtn.addEventListener("click", closeRate);

// click the dark background to close
rateDiv.addEventListener("click", (e) => {
    if (e.target === rateDiv) closeRate();
});

rateStarBtns.forEach((btn, i) => {
    btn.addEventListener("mouseenter", () => paintStars(i + 1)); // preview on hover
    btn.addEventListener("click", () => {
        rating = i + 1;
        paintStars(rating);
    });
});
rateStarsBox.addEventListener("mouseleave", () => paintStars(rating));

rateSubmit.addEventListener("click", () => {
    // no rating picked: shake the stars
    if (!rating) {
        rateStarsBox.classList.remove("shake");
        void rateStarsBox.offsetWidth; // restarts the animation
        rateStarsBox.classList.add("shake");
        return;
    }

    const feedback = {
        rating,
        name: document.getElementById("rateName").value.trim(),
        comment: document.getElementById("rateComment").value.trim()
    };
    console.log(feedback); // replace with your real submit (form service, backend, etc.)

    // reset and close
    rating = 0;
    paintStars(0);
    document.getElementById("rateName").value = "";
    document.getElementById("rateComment").value = "";
    closeRate();
});

// Esc key closes whichever popup is open
document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
        closeContact();
        closeRate();
        setNav(false);
    }
});


/* ===================== TABLET HAMBURGER PANEL ===================== */
const navBar = document.getElementById("navBar");
const hamburger = document.getElementById("hamburger");
const navTalkMobile = document.getElementById("navTalkMobile");

function setNav(open) {
    if (!navBar || !hamburger) return;
    navBar.classList.toggle("open", open);
    hamburger.setAttribute("aria-expanded", open);
    document.documentElement.classList.toggle("navLock", open);
}

if (hamburger) {
    hamburger.addEventListener("click", (e) => {
        e.stopPropagation();
        setNav(!navBar.classList.contains("open"));
    });
} else {
    console.warn('The hamburger button (id="hamburger") is missing from the nav in index.html');
}

// picking a link (or Talk to Us) closes the panel
document.querySelectorAll("#navItem a").forEach(a => a.addEventListener("click", () => setNav(false)));

if (navTalkMobile) {
    navTalkMobile.addEventListener("click", () => {
        setNav(false);
        openContact();
    });
}

// tapping the dark layer (it belongs to the navbar) closes the panel
navBar.addEventListener("click", (e) => {
    if (e.target === navBar) setNav(false);
});

// back to desktop size: make sure the panel is closed
window.addEventListener("resize", () => {
    if (window.innerWidth > 1023) setNav(false);
});