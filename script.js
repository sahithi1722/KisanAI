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

const weatherInfo = code => {
  if (code === 0) return {icon:'☀️',desc:'Clear sky'};
  if ([1,2].includes(code)) return {icon:'🌤️',desc:'Partly cloudy'};
  if (code === 3) return {icon:'☁️',desc:'Overcast'};
  if ([45,48].includes(code)) return {icon:'🌫️',desc:'Foggy'};
  if ([51,53,55].includes(code)) return {icon:'🌦️',desc:'Drizzle'};
  if ([61,63,65].includes(code)) return {icon:'🌧️',desc:'Rain'};
  if ([80,81,82].includes(code)) return {icon:'🌦️',desc:'Rain showers'};
  if ([95,96,99].includes(code)) return {icon:'⛈️',desc:'Thunderstorm'};
  return {icon:'🌤️',desc:'Weather available'};
};

function updateFarmStatus(temp, hum, precip){
  waterStress.textContent = temp > 34 && hum < 45 && precip === 0 ? 'High' : (temp > 30 || hum < 55 ? 'Medium' : 'Low');
  cropHealth.textContent = `${temp > 38 || temp < 8 ? 58 : (temp > 34 || hum > 90 ? 68 : 76)}%`;
  diseaseRisk.textContent = hum > 85 && precip > 2 ? 'High' : (hum > 75 ? 'Medium' : 'Low');
}

async function getWeather(lat, lon, place){
  try{
    weatherDescription.textContent='Loading weather...';
    const url=`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m&timezone=auto`;
    const response=await fetch(url);
    if(!response.ok) throw new Error('Weather request failed');
    const current=(await response.json()).current;
    const info=weatherInfo(current.weather_code);
    locationName.textContent=place;
    weatherIcon.textContent=info.icon;
    temperature.textContent=`${Math.round(current.temperature_2m)}°C`;
    weatherDescription.textContent=info.desc;
    humidity.textContent=`${Math.round(current.relative_humidity_2m)}%`;
    rain.textContent=`${Number(current.precipitation).toFixed(1)} mm`;
    wind.textContent=`${Math.round(current.wind_speed_10m)} km/h`;
    updateFarmStatus(current.temperature_2m,current.relative_humidity_2m,current.precipitation);
  }catch(err){
    console.error(err);
    weatherDescription.textContent='Weather unavailable';
  }
}

async function searchLocation(){
  const query=locationInput.value.trim();
  if(!query) return locationInput.focus();
  searchLocationBtn.textContent='Searching...';
  locationResults.innerHTML='';
  try{
    const url=`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=5&language=en&format=json`;
    const response=await fetch(url);
    if(!response.ok) throw new Error('Location search failed');
    const data=await response.json();
    if(!data.results?.length){
      locationResults.innerHTML='<div class="location-option">Location not found.</div>';
      return;
    }
    data.results.forEach(location=>{
      const button=document.createElement('button');
      button.type='button';
      button.className='location-option';
      button.textContent=[location.name,location.admin1,location.country].filter(Boolean).join(', ');
      button.addEventListener('click',()=>selectLocation(location));
      locationResults.appendChild(button);
    });
  }catch(err){
    console.error(err);
    locationResults.innerHTML='<div class="location-option">Unable to search location.</div>';
  }finally{ searchLocationBtn.textContent='Search'; }
}

function selectLocation(location){
  locationInput.value=location.name;
  locationResults.innerHTML='';
  getWeather(location.latitude,location.longitude,[location.name,location.admin1,location.country].filter(Boolean).join(', '));
}

function useCurrentLocation(){
  if(!navigator.geolocation){ alert('Geolocation is not supported by this browser.'); return; }
  currentLocationBtn.textContent='Getting location...';
  navigator.geolocation.getCurrentPosition(
    pos=>{
      getWeather(pos.coords.latitude,pos.coords.longitude,'Your Current Location');
      currentLocationBtn.textContent='Use My Location';
    },
    err=>{
      console.error(err);
      currentLocationBtn.textContent=' Use My Location';
      alert('Please allow location access in your browser.');
    }
  );
}

searchLocationBtn.addEventListener('click',searchLocation);
currentLocationBtn.addEventListener('click',useCurrentLocation);
locationInput.addEventListener('keydown',e=>{ if(e.key==='Enter') searchLocation(); });

const observer=new IntersectionObserver(entries=>{
  entries.forEach(entry=>{
    if(entry.isIntersecting){ entry.target.classList.add('visible'); observer.unobserve(entry.target); }
  });
},{threshold:.12});
document.querySelectorAll('.reveal').forEach(el=>observer.observe(el));

menuToggle.addEventListener('click',()=>{
  const open=navLinks.classList.toggle('mobile-open');
  menuToggle.setAttribute('aria-expanded',String(open));
});

document.querySelectorAll('.nav-links a').forEach(link=>link.addEventListener('click',()=>{
  navLinks.classList.remove('mobile-open');
  menuToggle.setAttribute('aria-expanded','false');
}));

getWeather(20.2961,85.8245,'Bhubaneswar, Odisha');
