/* =========================================================
   KISANAI — APPLICATION JAVASCRIPT
========================================================= */


/* =========================================================
   PAGE LOAD
========================================================= */
/* =========================================================
   LOGIN PROTECTION
========================================================= */

const publicPages = [
    "login.html",
    "register.html",
    "index.html",
    ""
];

const currentPage =
    window.location.pathname.split("/").pop();

const isLoggedIn =
    localStorage.getItem("kisanAI_loggedIn") === "true";

if (!publicPages.includes(currentPage) && !isLoggedIn) {
    window.location.href = "login.html";
}

document.addEventListener("DOMContentLoaded", () => {

    initializeNavigation();
    initializeCropScanner();
    initializeZoneInteractions();

});


/* =========================================================
   NAVIGATION
========================================================= */

function initializeNavigation() {

    const currentPage =
        window.location.pathname.split("/").pop();

    document
        .querySelectorAll(".nav-item")
        .forEach(item => {

            const href = item
                .getAttribute("href")
                ?.split("/")
                .pop();

            if (href === currentPage) {
                item.classList.add("active");
            }

        });

}


/* =========================================================
   CROP SCANNER
========================================================= */

function initializeCropScanner() {

    const input =
        document.getElementById("cropImageInput");

    const preview =
        document.getElementById("previewImage");

    const placeholder =
        document.getElementById("cameraPlaceholder");

    const analyzeBtn =
        document.getElementById("analyzeBtn");

    const result =
        document.getElementById("analysisResult");


    if (!input) {
        return;
    }


    /* IMAGE UPLOAD */

    input.addEventListener("change", event => {

        const file =
            event.target.files[0];

        if (!file) {
            return;
        }


        if (!file.type.startsWith("image/")) {

            alert("Please select an image.");

            return;
        }


        const imageURL =
            URL.createObjectURL(file);

        preview.src = imageURL;

        preview.style.display = "block";

        if (placeholder) {
            placeholder.style.display = "none";
        }

        if (analyzeBtn) {
            analyzeBtn.disabled = false;
            analyzeBtn.style.opacity = "1";
        }

    });


    /* ANALYZE */

    if (analyzeBtn) {

        analyzeBtn.addEventListener("click", () => {

            const selectedZone =
                document.getElementById("scanZone")?.value
                || "Zone B";


            analyzeBtn.innerHTML =
                "Analyzing crop...";

            analyzeBtn.disabled = true;


            setTimeout(() => {

                if (result) {

                    result.classList.add("show");

                    result.scrollIntoView({
                        behavior: "smooth",
                        block: "start"
                    });

                }


                analyzeBtn.innerHTML =
                    "✓ Analysis Complete";


                saveScanToHistory(selectedZone);

            }, 1400);

        });

    }

}


/* =========================================================
   SAVE DEMO SCAN
========================================================= */

function saveScanToHistory(zone) {

    const existing =
        JSON.parse(
            localStorage.getItem("kisanAI_scans")
            || "[]"
        );


    const scan = {

        id: Date.now(),

        zone: zone,

        date:
            new Date().toLocaleDateString(),

        time:
            new Date().toLocaleTimeString(),

        health: 76,

        observation:
            "Possible water stress"

    };


    existing.unshift(scan);


    localStorage.setItem(
        "kisanAI_scans",
        JSON.stringify(existing)
    );

}


/* =========================================================
   ZONE INTERACTIONS
========================================================= */

function initializeZoneInteractions() {

    const zones =
        document.querySelectorAll(".map-zone");


    if (!zones.length) {
        return;
    }


    zones.forEach(zone => {

        zone.addEventListener("click", () => {

            zones.forEach(item => {
                item.classList.remove("selected");
            });

            zone.classList.add("selected");

            const zoneName =
                zone.dataset.zone
                || zone.querySelector("span")?.textContent;

            if (zoneName) {

                localStorage.setItem(
                    "kisanAI_selectedZone",
                    zoneName
                );

            }

        });

    });

}


/* =========================================================
   BUTTON LOADING EFFECT
========================================================= */

document.addEventListener("click", event => {

    const button =
        event.target.closest(".primary-btn");

    if (!button) {
        return;
    }


    if (
        button.tagName === "A" &&
        button.getAttribute("href")
    ) {
        return;
    }

});


/* =========================================================
   DEMO WEATHER DATA
========================================================= */

const demoWeather = {

    city: "Bhubaneswar",

    temperature: 26,

    humidity: 95,

    rainfall: 0,

    wind: 11,

    condition: "Overcast"

};


/* =========================================================
   FUTURE BACKEND INTEGRATION
========================================================= */

/*
    Later your backend can replace the demo data above.

    Example:

    fetch("/api/weather")
        .then(response => response.json())
        .then(data => {
            // Update weather cards
        });


    Camera:

    The current scanner is frontend-only.

    Later:

    image
      ↓
    POST /api/scan
      ↓
    Computer Vision model
      ↓
    AI result
      ↓
    Update analysis-result


    The frontend structure is intentionally
    prepared for this integration.
*/


/* =========================================================
   LANGUAGE SUPPORT — FUTURE
========================================================= */

/*
    Planned:

    English
    ଓଡ଼ିଆ
    Hindi

    The UI can later be connected to a
    translation dictionary or backend.
*/

/* =========================================================
   LOGOUT
========================================================= */

const logoutBtn = document.getElementById("logoutBtn");

if (logoutBtn) {
    logoutBtn.addEventListener("click", function (event) {

        event.preventDefault();

        localStorage.removeItem("kisanAI_loggedIn");

        window.location.href = "login.html";
    });
}