/* ======================================================================
   BJFC script
   - original page code (carousel, menu overlay, smooth scroll)
   - tablet: menu shows 2 cards per row with up/down buttons
   - phone: menu has 2 views (highlights / drinks) + about picture slider
   - tablet + phone: hamburger panel
   - Talk to Us popup + Rate Us popup
   ====================================================================== */

/* ======================= SCROLL ANIMATIONS =======================
   Pieces tagged data-reveal="..." in index.html (styles: reveal.css)
   glide into place every time they scroll into view, and reset once they
   are fully out of view - so they play again when you scroll back.        */
(function () {
    const root = document.documentElement;
    const items = Array.from(document.querySelectorAll("[data-reveal]"));
    window.__revealReady = true;               // tells the safety timer in <head> we started

    // animations switched off: nothing was hidden, just clean up
    if (!root.classList.contains("revealOn")) {
        items.forEach(el => el.removeAttribute("data-reveal"));
        return;
    }

    // Distance from the top of the PAGE to the top of an element.
    // offsetTop ignores translate/scale, so the animation itself can never
    // confuse this check (which is what made it flicker / not trigger before).
    function pageTop(el) {
        let y = 0;
        for (let n = el; n; n = n.offsetParent) y += n.offsetTop;
        return y;
    }

    let queued = false;
    function check() {
        queued = false;
        const vh = window.innerHeight;
        const scroll = window.scrollY;
        items.forEach(el => {
            if (el.offsetParent === null) return;          // not displayed right now
            const top = pageTop(el) - scroll;
            const bottom = top + el.offsetHeight;
            const shown = el.classList.contains("revealed");
            if (!shown && top < vh * 0.92 && bottom > 0) {
                el.classList.add("revealed");              // came into view -> play
            } else if (shown && (top > vh || bottom < 0)) {
                el.classList.remove("revealed");           // fully out of view -> reset, ready to play again
            }
        });
    }
    function queueCheck() {
        if (queued) return;
        queued = true;
        requestAnimationFrame(check);
    }

    window.addEventListener("scroll", queueCheck, { passive: true });
    window.addEventListener("resize", queueCheck);
    window.addEventListener("orientationchange", queueCheck);
    window.addEventListener("load", queueCheck);   // pictures loading can move things
    queueCheck();
})();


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
const mainBtnDiv = document.getElementById("mainBtnDiv");

// tablet + phone: the "View Our Menu" fill animation plays on click (desktop uses hover)
function resetHeroButton() {
    if (!mainBtnDiv) return;
    mainBtnDiv.classList.add("noAnim");        // no backwards animation
    mainBtnDiv.classList.remove("clicked");
    void mainBtnDiv.offsetWidth;
    setTimeout(() => mainBtnDiv.classList.remove("noAnim"), 60);
}
const upBtnz = document.getElementById("upBtnz");
const downBtnz = document.getElementById("downBtnz");

// which layout is active (tablet.css / phone.css use the same breakpoints)
const isPhone = () => window.matchMedia("(max-width: 599px)").matches;
const isTablet = () => window.matchMedia("(min-width: 600px) and (max-width: 1023px)").matches;
const isCompact = () => window.matchMedia("(max-width: 1023px)").matches;   // tablet or phone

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
        // phone: tapping the small card (next / Fried Chicken) switches the view
        if (isPhone()) {
            if (i === 1 && phoneView === 0) setView(1);
            if (i === 0 && phoneView === 1) setView(0);
        }
    });
});
setRow(0);


/* ---------------- PHONE MENU: highlights view + drinks view ----------------
   phoneView 0 = HIGHLIGHTS (Fried Chicken card is big)
   phoneView 1 = drinks, one at a time (Fried Chicken card goes small at the top)
   drink       = which drink is in the middle (0 - 4)
   phone.css reads --view and --d to move the cards.
------------------------------------------------------------------------------ */
const drinkPrev = document.getElementById("drinkPrev");
const drinkNext = document.getElementById("drinkNext");
const drinkDots = document.querySelectorAll("#drinkDots span");
const DRINK_COUNT = 5;
let phoneView = 0;
let drink = 0;

function setView(v) {
    phoneView = v;
    if (v === 0) setDrink(0);
    mainMenu.style.setProperty("--view", v);
    mainMenu.classList.toggle("drinksView", v === 1);

    upBtnz.disabled = v === 0;
    upBtnz.style.opacity = v === 0 ? ".3" : "1";
    downBtnz.disabled = v === 1;
    downBtnz.style.opacity = v === 1 ? ".3" : "1";
}

function setDrink(n) {
    drink = Math.max(0, Math.min(DRINK_COUNT - 1, n));
    mainMenu.style.setProperty("--d", drink);

    drinkDots.forEach((dot, i) => dot.classList.toggle("active", i === drink));
    if (drinkPrev) drinkPrev.style.opacity = "";   // let the css decide (visible in the drinks view)
    if (drinkNext) drinkNext.style.opacity = "";
    if (drinkPrev) drinkPrev.dataset.end = drink === 0;
    if (drinkNext) drinkNext.dataset.end = drink === DRINK_COUNT - 1;
}
setDrink(0);

if (drinkPrev) drinkPrev.addEventListener("click", () => setDrink(drink - 1));
if (drinkNext) drinkNext.addEventListener("click", () => setDrink(drink + 1));
drinkDots.forEach((dot, i) => dot.addEventListener("click", () => setDrink(i)));

// swipe on the phone menu: left/right = next/previous drink, up/down = switch view
let touchX = 0;
let touchY = 0;
mainMenu.addEventListener("touchstart", (e) => {
    touchX = e.touches[0].clientX;
    touchY = e.touches[0].clientY;
}, { passive: true });

mainMenu.addEventListener("touchend", (e) => {
    if (!isPhone() || !mainMenu.classList.contains("moveUpMoreMore")) return;

    const dx = e.changedTouches[0].clientX - touchX;
    const dy = e.changedTouches[0].clientY - touchY;

    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
        if (phoneView === 1) setDrink(drink + (dx < 0 ? 1 : -1));
    } else if (Math.abs(dy) > 60 && Math.abs(dy) > Math.abs(dx)) {
        setView(dy < 0 ? 1 : 0);
    }
}, { passive: true });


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
        resetHeroButton();

        // Reset navigation buttons
        idk = true;

        upBtnz.disabled = true;
        upBtnz.style.opacity = ".3";

        downBtnz.disabled = false;
        downBtnz.style.opacity = "1";

        // tablet: go back to the first row
        setRow(0);

        // phone: back to the highlights view, first drink
        setView(0);
        setDrink(0);
    }, 850);

});

upBtnz.addEventListener("click", () => {
    if (isPhone()) {
        setView(0);
        return;
    }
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
    if (isPhone()) {
        setView(1);
        return;
    }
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

    if (isCompact() && mainBtnDiv) {
        mainBtnDiv.classList.remove("clicked");
        void mainBtnDiv.offsetWidth;                // restart the animation if it is clicked again
        mainBtnDiv.classList.add("clicked");
    }

    mainMenu.classList.add("showMenu");               // step 1: only the bumps

    const t1 = isCompact() ? 1800 : 1200;             // step 2 delay
    const t2 = isCompact() ? 3600 : 2300;             // step 3 delay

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

// desktop only: make long comments a bit smaller (tablet.css / phone.css size them on small screens)
if (window.innerWidth > 1023) {
    document.querySelectorAll(".commentBox p").forEach(p => {
        const lineHeight = parseFloat(getComputedStyle(p).lineHeight);

        if (p.scrollHeight > lineHeight * 2) {
            p.style.fontSize = "1.2rem";
        }
    });
}
let scrollRaf = null;
let scrollTimer = null;

function stopSmoothScroll() {
    if (scrollRaf) { cancelAnimationFrame(scrollRaf); scrollRaf = null; }
    if (scrollTimer) { clearTimeout(scrollTimer); scrollTimer = null; }
}

function smoothScrollTo(target, duration) {
    stopSmoothScroll();                       // clicking another link while scrolling: stop the old scroll first

    const startPosition = window.scrollY;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const targetPosition = Math.min(
        Math.max(target.getBoundingClientRect().top + window.scrollY - 20, 0),
        maxScroll
    );
    const distance = targetPosition - startPosition;
    if (Math.abs(distance) < 2) return;

    // longer trips take a little longer, short trips stay quick (0.6s - 1.4s)
    const time = duration || Math.min(1400, Math.max(600, Math.abs(distance) * 0.35));

    // gentle ease in-out
    const ease = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

    let last = null;
    let elapsed = 0;

    function animation(now) {
        if (last === null) last = now;
        // a slow frame (busy phone / tablet) counts as at most ~1/30s, so the page
        // never "catches up" with one big sudden jump
        elapsed += Math.min(now - last, 34);
        last = now;

        const progress = Math.min(elapsed / time, 1);
        window.scrollTo(0, startPosition + distance * ease(progress));

        if (progress < 1) scrollRaf = requestAnimationFrame(animation);
        else scrollRaf = null;
    }

    scrollRaf = requestAnimationFrame(animation);
}

// the user grabs the page (wheel / touch / keys) -> let them take over
["wheel", "touchstart", "keydown"].forEach(evt =>
    window.addEventListener(evt, stopSmoothScroll, { passive: true })
);

document.querySelectorAll('#navItem a[href^="#"], #loc a[href^="#"]').forEach(link => {
    link.addEventListener("click", function(e) {
        e.preventDefault();

        // If Menu is clicked, open the menu
        if (this.id === "navMenuLink") {
            menuBtn.click();
            return;
        }

        const target = document.querySelector(this.getAttribute("href"));
        if (!target) return;

        // tablet / phone: the hamburger panel is open. Let it slide away FIRST,
        // then glide to the section (scrolling while the panel animates made the
        // page stutter, then rush).  Desktop has no panel, so it starts right away.
        const panelOpen = navBar && navBar.classList.contains("open");
        if (panelOpen) {
            setNav(false);
            stopSmoothScroll();
            scrollTimer = setTimeout(() => {
                scrollTimer = null;
                smoothScrollTo(target);
            }, 380);                          // the panel closes in .4s (tablet.css)
        } else {
            smoothScrollTo(target);
        }
    });
});


// navbar logo: same as pressing "Home" (glides back to the hero section; on tablet / phone it also closes the panel)
const navLogo = document.querySelector("#navBar img");
if (navLogo) {
    navLogo.addEventListener("click", () => {
        const homeLink = document.querySelector('#navItem a[href="#heroSection"]');
        if (homeLink) homeLink.click();
    });
}

/* ===================== PHONE: ABOUT PICTURE SLIDER ===================== */
const aboutPicture = document.getElementById("aboutPicture");
const aboutPrev = document.getElementById("aboutPrev");
const aboutNext = document.getElementById("aboutNext");
const aboutPicWrap = document.getElementById("aboutPicWrap");
let aboutSlide = 0;

function setSlide(n) {
    if (!aboutPicture) return;
    aboutSlide = (n + 2) % 2;                 // 2 pictures: owner + store
    aboutPicture.dataset.slide = aboutSlide;
}

if (aboutPrev) aboutPrev.addEventListener("click", () => setSlide(aboutSlide - 1));
if (aboutNext) aboutNext.addEventListener("click", () => setSlide(aboutSlide + 1));

// swipe the pictures with a finger
if (aboutPicWrap) {
    let sx = 0;
    aboutPicWrap.addEventListener("touchstart", (e) => { sx = e.touches[0].clientX; }, { passive: true });
    aboutPicWrap.addEventListener("touchend", (e) => {
        if (!isPhone()) return;
        const dx = e.changedTouches[0].clientX - sx;
        if (Math.abs(dx) > 40) setSlide(aboutSlide + (dx < 0 ? 1 : -1));
    }, { passive: true });
}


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

/* ---- error alert (red message at the top of the popup) ---- */
const alertTimers = new Map();
function hideAlert(el) {
    el.hidden = true;
    clearTimeout(alertTimers.get(el));
}
function showAlert(el, title, problems) {
    el.innerHTML = "";
    const icon = document.createElement("i");
    icon.className = "fa-solid fa-triangle-exclamation";
    const body = document.createElement("div");
    const heading = document.createElement("strong");
    heading.textContent = title;
    body.appendChild(heading);
    if (problems.length) {
        const list = document.createElement("ul");
        problems.forEach(text => {
            const li = document.createElement("li");
            li.textContent = text;
            list.appendChild(li);
        });
        body.appendChild(list);
    }
    el.append(icon, body);
    el.hidden = false;
    el.style.animation = "none";          // restart the pop-in
    void el.offsetWidth;
    el.style.animation = "";
    clearTimeout(alertTimers.get(el));
    alertTimers.set(el, setTimeout(() => hideAlert(el), 6000));
}
document.querySelectorAll(".formAlert").forEach(el => el.addEventListener("click", () => hideAlert(el)));

const contactAlert = document.getElementById("contactAlert");
const contactThanksName = document.getElementById("contactThanksName");
const contactThanksEmail = document.getElementById("contactThanksEmail");
const contactBox = document.getElementById("centerContainer");
const contactThanksText = document.getElementById("contactThanksText");
const contactThanksDone = document.getElementById("contactThanksDone");

function openContact() {
    contactBox.classList.remove("sent");   // always start on the form
    hideAlert(contactAlert);
    contactFields.forEach(f => f.classList.remove("invalid"));
    contactDiv.classList.add("show");
}

function closeContact() {
    contactDiv.classList.remove("show");
    hideAlert(contactAlert);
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
    field.addEventListener("input", () => {
        field.classList.remove("invalid");
        if (!contactFields.some(f => f.classList.contains("invalid"))) hideAlert(contactAlert);
    });
});

contactSubmit.addEventListener("click", () => {
    // check every field and collect WHAT is wrong so we can tell the person
    const missingText = ["Your name is missing.", "Your email address is missing.", "Your message is empty."];
    const problems = [];

    contactFields.forEach((field, i) => {
        const value = field.value.trim();
        let problem = "";
        if (value === "") problem = missingText[i];
        else if (!field.checkValidity()) problem = "That email address doesn't look right (example: name@email.com).";
        field.classList.toggle("invalid", problem !== "");
        if (problem) problems.push(problem);
    });

    if (problems.length) {
        showAlert(contactAlert, "We can't send your message yet:", problems);
        contactFields.find(f => f.classList.contains("invalid")).focus();
        return;
    }
    hideAlert(contactAlert);

    console.log({
        name: contactFields[0].value.trim(),
        email: contactFields[1].value.trim(),
        message: contactFields[2].value.trim()
    }); // replace with your real submit (form service, backend, etc.)

    // show the thank-you panel instead of just closing
    const sentName = contactFields[0].value.trim();
    const sentEmail = contactFields[1].value.trim();
    contactThanksText.textContent =
        "Salamat, " + sentName + "! We got your message and will get back to you soon.";
    contactThanksName.textContent = sentName;
    contactThanksEmail.textContent = sentEmail;
    contactFields.forEach(field => (field.value = ""));
    contactBox.classList.add("sent");
    contactThanksDone.focus({ preventScroll: true });
});
contactThanksDone.addEventListener("click", closeContact);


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

const rateAlert = document.getElementById("rateAlert");
const rateThanksScore = document.getElementById("rateThanksScore");
const rateBox = document.getElementById("rateContainer");
const rateThanksStars = document.getElementById("rateThanksStars");
const rateThanksText = document.getElementById("rateThanksText");
const rateThanksDone = document.getElementById("rateThanksDone");

function openRate() {
    rateBox.classList.remove("sent");   // always start on the form
    hideAlert(rateAlert);
    rateDiv.classList.add("show");
}

function closeRate() {
    rateDiv.classList.remove("show");
    hideAlert(rateAlert);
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
        hideAlert(rateAlert);
    });
});
rateStarsBox.addEventListener("mouseleave", () => paintStars(rating));

rateSubmit.addEventListener("click", () => {
    // no rating picked: shake the stars
    if (!rating) {
        rateStarsBox.classList.remove("shake");
        void rateStarsBox.offsetWidth; // restarts the animation
        rateStarsBox.classList.add("shake");
        showAlert(rateAlert, "Please choose a star rating first:", ["Tap 1 to 5 stars to tell us how we did."]);
        return;
    }

    const feedback = {
        rating,
        name: document.getElementById("rateName").value.trim(),
        comment: document.getElementById("rateComment").value.trim()
    };
    console.log(feedback); // replace with your real submit (form service, backend, etc.)

    // build the thank-you panel (stars they picked + a message)
    hideAlert(rateAlert);
    const sentName = feedback.name;
    rateThanksStars.innerHTML = "";
    for (let i = 0; i < 5; i++) {
        const star = document.createElement("i");
        star.className = (i < feedback.rating ? "fa-solid" : "fa-regular") + " fa-star";
        rateThanksStars.appendChild(star);
    }
    rateThanksText.textContent =
        (sentName ? "Salamat, " + sentName + "! " : "Salamat! ") +
        "Thanks for taking the time to rate us. Your feedback helps us serve you better.";
    rateThanksScore.textContent = feedback.rating + " out of 5";

    // reset the form, then show the thank-you panel
    rating = 0;
    paintStars(0);
    document.getElementById("rateName").value = "";
    document.getElementById("rateComment").value = "";
    rateBox.classList.add("sent");
    rateThanksDone.focus({ preventScroll: true });
});
rateThanksDone.addEventListener("click", closeRate);

// Esc key closes whichever popup is open
document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
        closeContact();
        closeRate();
        closeItem();
        setNav(false);
    }
});


/* ===================== TABLET + PHONE HAMBURGER PANEL ===================== */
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
        const closing = navBar.classList.contains("open");
        if (closing) {
            // clicking the X: pop the yellow circle behind it while the panel closes
            hamburger.classList.remove("tap");
            void hamburger.offsetWidth;          // restart the animation
            hamburger.classList.add("tap");
            setTimeout(() => hamburger.classList.remove("tap"), 550);
        }
        setNav(!closing);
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


/* ====================== MENU ITEM POPUP (arrow button on a menu card) ======================
   Click the round arrow button on any menu card -> popup with that item's picture, name,
   size, description and price (all copied from the card, so editing the card edits the popup).
   "Got It!", the dark background or Esc closes it.
   ============================================================================================ */
const itemPopup = document.getElementById("itemPopup");
const itemPopupCard = document.getElementById("itemPopupCard");
const popImg = document.getElementById("popImg");
const popName = document.getElementById("popName");
const popSize = document.getElementById("popSize");
const popDesc = document.getElementById("popDesc");
const popPrice = document.getElementById("popPrice");
const popGotIt = document.getElementById("popGotIt");

let popToken = 0;

function openItem(card) {
    const img = card.querySelector("img");

    // the chicken meal has its own layout, the 5 drinks share one
    itemPopupCard.dataset.kind = img.id === "chickenItem" ? "chicken" : "drink";
    itemPopupCard.dataset.item = img.id;   // lets the CSS nudge each drink picture on its own

    // hide the old picture first, then show the new one only when it is ready
    // (before, the previous item's photo stayed on screen for a moment, then jumped to the right one)
    const token = ++popToken;
    const reveal = () => { if (token === popToken) popImg.classList.add("ready"); };
    popImg.classList.remove("ready");
    popImg.removeAttribute("src");
    popImg.src = img.currentSrc || img.src;
    if (popImg.decode) {
        popImg.decode().then(reveal).catch(reveal);
    }
    popImg.onload = reveal;
    popImg.onerror = reveal;
    setTimeout(reveal, 1500);   // safety net: the picture is never left hidden
    popName.textContent = card.querySelector(".productName").textContent.trim();
    // long names (e.g. Caramel Macchiato) get a smaller font in the popup so they never run into the price
    if (popName.textContent.length > 14) itemPopupCard.dataset.long = "1";
    else delete itemPopupCard.dataset.long;
    popSize.textContent = card.querySelector(".productSize").textContent.trim();
    popDesc.textContent = card.querySelector(".productP").textContent.trim();
    popPrice.textContent = card.querySelector(".price").textContent.trim();
    popImg.alt = popName.textContent;

    itemPopup.classList.add("show");
    popGotIt.focus({ preventScroll: true });
}

function closeItem() {
    itemPopup.classList.remove("show");
}

// decode the menu pictures once the page has loaded so the popup opens instantly
window.addEventListener("load", () => {
    document.querySelectorAll(".menuItemClass img").forEach(i => {
        if (i.decode) i.decode().catch(() => {});
    });
});

document.querySelectorAll(".menuMainBtn").forEach(btn => {
    const card = btn.closest(".menuItemClass");

    // the buttons are plain divs: make them work with the keyboard too
    btn.setAttribute("role", "button");
    btn.setAttribute("tabindex", "0");
    btn.setAttribute("aria-label", "View " + card.querySelector(".productName").textContent.trim());

    const tryOpen = (e) => {
        e.stopPropagation();   // don't also trigger the card's own click (tablet row / phone view)
        // only when the full menu is showing and this card is actually visible
        if (!mainMenu.classList.contains("moveUpMoreMore")) return;
        if (parseFloat(getComputedStyle(card).opacity) < 0.5) return;
        openItem(card);
    };

    btn.addEventListener("click", tryOpen);
    btn.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            tryOpen(e);
        }
    });
});

popGotIt.addEventListener("click", closeItem);

// click the dark background to close
itemPopup.addEventListener("click", (e) => {
    if (e.target === itemPopup) closeItem();
});

/* =====================================================================
   SMOOTH HERO SCALE
   Sets --k (0 -> 1) on <html> while the window gets smaller, so the hero
   (see "SMALL-WINDOW HERO" in style.css) grows gradually instead of
   jumping. 0 = normal layout, 1 = full small-window layout.
   Change the 4 numbers to start/finish the growing earlier or later.
   ===================================================================== */
(function () {
    var W_START = 1400, W_END = 1134;   // width:  starts growing at 1400px, finished at 1134px
    var H_START = 900,  H_END = 720;    // height: starts growing at 900px,  finished at 720px

    function ramp(v, start, end) {      // 0 at "start" ... 1 at "end", eased
        var t = Math.min(1, Math.max(0, (start - v) / (start - end)));
        return t * t * (3 - 2 * t);     // smoothstep = soft start and soft finish
    }
    function update() {
        var k = ramp(window.innerWidth, W_START, W_END) * ramp(window.innerHeight, H_START, H_END);
        document.documentElement.style.setProperty("--k", k.toFixed(4));
    }
    update();
    window.addEventListener("resize", update);
})();