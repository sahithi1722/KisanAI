const locationInput = document.getElementById('locationInput');
const searchLocationBtn = document.getElementById('searchLocationBtn');
const currentLocationBtn = document.getElementById('currentLocationBtn');
const locationResults = document.getElementById('locationResults');

const locationName = document.getElementById('locationName');
const weatherIcon = document.getElementById('weatherIcon');
const temperature = document.getElementById('temperature');
const weatherDescription = document.getElementById('weatherDescription');
const humidity = document.getElementById('humidity');
const rain = document.getElementById('rain');
const wind = document.getElementById('wind');
const waterStress = document.getElementById('waterStress');
const cropHealth = document.getElementById('cropHealth');
const diseaseRisk = document.getElementById('diseaseRisk');

const menuToggle = document.getElementById('menuToggle');
const navLinks = document.getElementById('navLinks');


/* =========================================================
   WEATHER
========================================================= */

const weatherInfo = code => {

    if (code === 0)
        return {
            icon: '☀️',
            desc: 'Clear sky'
        };

    if ([1, 2].includes(code))
        return {
            icon: '🌤️',
            desc: 'Partly cloudy'
        };

    if (code === 3)
        return {
            icon: '☁️',
            desc: 'Overcast'
        };

    if ([45, 48].includes(code))
        return {
            icon: '🌫️',
            desc: 'Foggy'
        };

    if ([51, 53, 55].includes(code))
        return {
            icon: '🌦️',
            desc: 'Drizzle'
        };

    if ([61, 63, 65].includes(code))
        return {
            icon: '🌧️',
            desc: 'Rain'
        };

    if ([71, 73, 75].includes(code))
        return {
            icon: '🌨️',
            desc: 'Snow'
        };

    if ([80, 81, 82].includes(code))
        return {
            icon: '🌦️',
            desc: 'Rain showers'
        };

    if ([95, 96, 99].includes(code))
        return {
            icon: '⛈️',
            desc: 'Thunderstorm'
        };

    return {
        icon: '🌤️',
        desc: 'Weather available'
    };
};


/* =========================================================
   FARM STATUS
========================================================= */

function updateFarmStatus(temp, hum, precip) {

    let water = 'Low';
    let health = 76;
    let disease = 'Low';

    if (
        temp > 34 &&
        hum < 45 &&
        precip === 0
    ) {
        water = 'High';

    } else if (
        temp > 30 ||
        hum < 55
    ) {
        water = 'Medium';
    }

    if (
        temp > 38 ||
        temp < 8
    ) {
        health = 58;

    } else if (
        temp > 34 ||
        hum > 90
    ) {
        health = 68;
    }

    if (
        hum > 85 &&
        precip > 2
    ) {
        disease = 'High';

    } else if (
        hum > 75
    ) {
        disease = 'Medium';
    }

    waterStress.textContent = water;
    cropHealth.textContent = `${health}%`;
    diseaseRisk.textContent = disease;
}


/* =========================================================
   RESET WEATHER
========================================================= */

function resetWeather() {

    locationName.textContent =
        'Your Farm Location';

    weatherIcon.textContent =
        '☁️';

    temperature.textContent =
        '--°C';

    weatherDescription.textContent =
        'Search a location to see weather';

    humidity.textContent =
        '--%';

    rain.textContent =
        '-- mm';

    wind.textContent =
        '-- km/h';

    waterStress.textContent =
        '--';

    cropHealth.textContent =
        '--%';

    diseaseRisk.textContent =
        '--';
}


/* =========================================================
   GET WEATHER
========================================================= */

async function getWeather(lat, lon, place) {

    locationName.textContent = place;

    weatherIcon.textContent = '☁️';

    temperature.textContent = '--°C';

    weatherDescription.textContent =
        'Loading weather...';

    humidity.textContent = '--%';

    rain.textContent = '-- mm';

    wind.textContent = '-- km/h';

    waterStress.textContent = '--';

    cropHealth.textContent = '--%';

    diseaseRisk.textContent = '--';

    try {

        const url =
            `https://api.open-meteo.com/v1/forecast` +
            `?latitude=${lat}` +
            `&longitude=${lon}` +
            `&current=temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m` +
            `&timezone=auto`;

        const response =
            await fetch(url);

        if (!response.ok) {
            throw new Error('Weather failed');
        }

        const data =
            await response.json();

        const current =
            data.current;

        const info =
            weatherInfo(
                current.weather_code
            );

        locationName.textContent =
            place;

        weatherIcon.textContent =
            info.icon;

        temperature.textContent =
            `${Math.round(current.temperature_2m)}°C`;

        weatherDescription.textContent =
            info.desc;

        humidity.textContent =
            `${Math.round(current.relative_humidity_2m)}%`;

        rain.textContent =
            `${Number(current.precipitation || 0).toFixed(1)} mm`;

        wind.textContent =
            `${Math.round(current.wind_speed_10m)} km/h`;

        updateFarmStatus(
            current.temperature_2m,
            current.relative_humidity_2m,
            current.precipitation || 0
        );

    } catch (error) {

        console.error(error);

        weatherDescription.textContent =
            'Weather unavailable';
    }
}


/* =========================================================
   SEARCH VARIABLES
========================================================= */

let searchTimer = null;
let activeController = null;
let requestNumber = 0;
let selectedLocation = null;


/* =========================================================
   CLEAN LOCATION NAME
========================================================= */

function cleanLocationName(location) {

    const name =
        location.name || '';

    const state =
        location.admin1 || '';

    if (
        state &&
        state.toLowerCase() !==
        name.toLowerCase()
    ) {
        return `${name}, ${state}`;
    }

    return name;
}


/* =========================================================
   REMOVE DUPLICATES
========================================================= */

function removeDuplicates(results) {

    const unique = new Map();

    results.forEach(location => {

        if (!location.name) {
            return;
        }

        const name =
            location.name
                .trim()
                .toLowerCase();

        const state =
            (location.admin1 || '')
                .trim()
                .toLowerCase();

        const key =
            `${name}|${state}`;

        if (!unique.has(key)) {

            unique.set(
                key,
                location
            );
        }
    });

    return Array.from(
        unique.values()
    );
}


/* =========================================================
   SHOW DROPDOWN
========================================================= */

function showDropdown(results) {

    locationResults.innerHTML = '';

    const list =
        document.createElement('div');

    list.className =
        'location-result-list';


    results.forEach(location => {

        const button =
            document.createElement('button');

        button.type = 'button';

        button.className =
            'location-result-item';


        const name =
            location.name || '';

        const state =
            location.admin1 || '';

        const country =
            location.country || 'India';


        const strong =
            document.createElement('strong');

        strong.textContent =
            name;


        const span =
            document.createElement('span');

        span.textContent =
            state
                ? `${state}, ${country}`
                : country;


        button.appendChild(
            strong
        );

        button.appendChild(
            span
        );


        /*
         * Use mousedown so selecting
         * the dropdown works before
         * the document click handler.
         */

        button.addEventListener(
            'mousedown',
            event => {
                event.preventDefault();
            }
        );


        button.addEventListener(
            'click',
            event => {

                event.stopPropagation();

                selectedLocation =
                    location;

                locationInput.value =
                    location.name;

                locationResults.innerHTML =
                    '';

                getWeather(
                    location.latitude,
                    location.longitude,
                    cleanLocationName(location)
                );
            }
        );


        list.appendChild(
            button
        );
    });


    locationResults.appendChild(
        list
    );
}


/* =========================================================
   LOADING DROPDOWN
========================================================= */

function showLoadingDropdown() {

    locationResults.innerHTML = `

        <div class="location-result-list">

            <div class="location-search-loading">

                Searching locations...

            </div>

        </div>

    `;
}


/* =========================================================
   NO RESULTS
========================================================= */

function showNoResults() {

    locationResults.innerHTML = `

        <div class="location-result-list">

            <div class="location-search-message">

                No Indian location found

            </div>

        </div>

    `;
}


/* =========================================================
   SEARCH LOCATIONS
========================================================= */

async function searchLocations(query) {

    const text =
        query.trim();


    if (text.length < 2) {

        locationResults.innerHTML =
            '';

        return;
    }


    if (activeController) {

        activeController.abort();

    }


    activeController =
        new AbortController();


    const thisRequest =
        ++requestNumber;


    showLoadingDropdown();


    try {

        const url =
            `https://geocoding-api.open-meteo.com/v1/search` +
            `?name=${encodeURIComponent(text)}` +
            `&count=20` +
            `&language=en` +
            `&format=json` +
            `&countryCode=IN`;


        const response =
            await fetch(
                url,
                {
                    signal:
                        activeController.signal
                }
            );


        if (!response.ok) {

            throw new Error(
                'Search failed'
            );
        }


        const data =
            await response.json();


        if (
            thisRequest !==
            requestNumber
        ) {
            return;
        }


        let results =
            data.results || [];


        /*
         * India only
         */

        results =
            results.filter(
                location => {

                    return (
                        location.country_code &&
                        location.country_code
                            .toUpperCase() === 'IN'
                    );
                }
            );


        /*
         * Remove duplicates
         */

        results =
            removeDuplicates(
                results
            );


        const searchText =
            text.toLowerCase();


        /*
         * Put exact matches first,
         * then names beginning with
         * what the user typed.
         */

        results.sort(
            (a, b) => {

                const aName =
                    (a.name || '')
                        .toLowerCase();

                const bName =
                    (b.name || '')
                        .toLowerCase();


                const aExact =
                    aName === searchText;

                const bExact =
                    bName === searchText;


                if (
                    aExact &&
                    !bExact
                ) {
                    return -1;
                }


                if (
                    !aExact &&
                    bExact
                ) {
                    return 1;
                }


                const aStarts =
                    aName.startsWith(
                        searchText
                    );

                const bStarts =
                    bName.startsWith(
                        searchText
                    );


                if (
                    aStarts &&
                    !bStarts
                ) {
                    return -1;
                }


                if (
                    !aStarts &&
                    bStarts
                ) {
                    return 1;
                }


                return 0;
            }
        );


        /*
         * Show only 6 suggestions
         */

        results =
            results.slice(
                0,
                6
            );


        if (
            !results.length
        ) {

            showNoResults();

            return;
        }


        showDropdown(
            results
        );


    } catch (error) {

        if (
            error.name ===
            'AbortError'
        ) {
            return;
        }

        console.error(error);

        locationResults.innerHTML =
            '';
    }
}


/* =========================================================
   LIVE SEARCH WHILE TYPING
========================================================= */

locationInput.addEventListener(
    'input',
    function() {

        selectedLocation =
            null;


        const query =
            locationInput.value.trim();


        clearTimeout(
            searchTimer
        );


        if (
            activeController
        ) {

            activeController.abort();

        }


        if (
            query.length === 0
        ) {

            locationResults.innerHTML =
                '';

            return;
        }


        if (
            query.length < 2
        ) {

            locationResults.innerHTML =
                '';

            return;
        }


        /*
         * Search after 250ms.
         */

        searchTimer =
            setTimeout(
                function() {

                    searchLocations(
                        query
                    );

                },
                250
            );
    }
);


/* =========================================================
   SEARCH BUTTON
========================================================= */

searchLocationBtn.addEventListener(
    'click',
    function(event) {

        event.stopPropagation();


        const query =
            locationInput.value.trim();


        if (!query) {

            locationInput.focus();

            return;
        }


        if (
            selectedLocation
        ) {

            getWeather(
                selectedLocation.latitude,
                selectedLocation.longitude,
                cleanLocationName(
                    selectedLocation
                )
            );

            locationResults.innerHTML =
                '';

            return;
        }


        clearTimeout(
            searchTimer
        );


        searchLocations(
            query
        );
    }
);


/* =========================================================
   ENTER KEY
========================================================= */

locationInput.addEventListener(
    'keydown',
    function(event) {

        if (
            event.key === 'Enter'
        ) {

            event.preventDefault();

            searchLocationBtn.click();
        }
    }
);


/* =========================================================
   USE MY LOCATION
========================================================= */

function useCurrentLocation() {

    if (
        !navigator.geolocation
    ) {

        alert(
            'Geolocation is not supported by this browser.'
        );

        return;
    }


    currentLocationBtn.textContent =
        'Getting location...';


    locationResults.innerHTML =
        '';


    navigator.geolocation.getCurrentPosition(

        async function(position) {

            const lat =
                position.coords.latitude;

            const lon =
                position.coords.longitude;


            let place =
                'Your Current Location';


            try {

                const response =
                    await fetch(
                        `https://api.bigdatacloud.net/data/reverse-geocode-client` +
                        `?latitude=${lat}` +
                        `&longitude=${lon}` +
                        `&localityLanguage=en`
                    );


                if (
                    response.ok
                ) {

                    const data =
                        await response.json();


                    const city =
                        data.city ||
                        data.locality ||
                        data.town ||
                        data.village ||
                        data.municipality ||
                        '';


                    const state =
                        data.principalSubdivision ||
                        data.state ||
                        '';


                    if (
                        city &&
                        state
                    ) {

                        place =
                            `${city}, ${state}`;

                    } else if (
                        city
                    ) {

                        place =
                            city;

                    } else if (
                        state
                    ) {

                        place =
                            state;
                    }
                }

            } catch (error) {

                console.error(error);
            }


            locationInput.value =
                place;


            getWeather(
                lat,
                lon,
                place
            );


            currentLocationBtn.textContent =
                'Use My Location';

        },


        function(error) {

            console.error(error);

            currentLocationBtn.textContent =
                'Use My Location';

            alert(
                'Please allow location access in your browser.'
            );
        },


        {
            enableHighAccuracy: true,
            timeout: 15000,
            maximumAge: 300000
        }
    );
}


/* =========================================================
   CURRENT LOCATION BUTTON
========================================================= */

currentLocationBtn.addEventListener(
    'click',
    function(event) {

        event.stopPropagation();

        useCurrentLocation();
    }
);


/* =========================================================
   CLOSE DROPDOWN OUTSIDE
========================================================= */

document.addEventListener(
    'click',
    function(event) {

        const insideSearch =
            event.target.closest(
                '.location-controls'
            );


        if (!insideSearch) {

            locationResults.innerHTML =
                '';
        }
    }
);


/* =========================================================
   MOBILE MENU
========================================================= */

const observer =
    new IntersectionObserver(
        entries => {

            entries.forEach(
                entry => {

                    if (
                        entry.isIntersecting
                    ) {

                        entry.target.classList.add(
                            'visible'
                        );

                        observer.unobserve(
                            entry.target
                        );
                    }
                }
            );

        },
        {
            threshold: 0.12
        }
    );


document
    .querySelectorAll('.reveal')
    .forEach(
        el => observer.observe(el)
    );


menuToggle.addEventListener(
    'click',
    () => {

        const open =
            navLinks.classList.toggle(
                'mobile-open'
            );


        menuToggle.setAttribute(
            'aria-expanded',
            String(open)
        );
    }
);


document
    .querySelectorAll('.nav-links a')
    .forEach(
        link => {

            link.addEventListener(
                'click',
                () => {

                    navLinks.classList.remove(
                        'mobile-open'
                    );

                    menuToggle.setAttribute(
                        'aria-expanded',
                        'false'
                    );
                }
            );
        }
);


/* =========================================================
   NO DEFAULT WEATHER
========================================================= */

resetWeather();