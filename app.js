function getWeatherIcon(code) {
  if (code === 0) return '☀️';
  if (code <= 2) return '🌤️';
  if (code <= 3) return '☁️';
  if (code <= 48) return '🌫️';
  if (code <= 57) return '🌦️';
  if (code <= 67) return '🌧️';
  if (code <= 77) return '❄️';
  if (code <= 82) return '🌧️';
  if (code <= 86) return '🌨️';
  if (code <= 99) return '⛈️';
  return '🌡️';
}
 
function getWeatherDesc(code) {
  if (code === 0) return 'Cerah';
  if (code <= 2) return 'Sebagian berawan';
  if (code <= 3) return 'Berawan';
  if (code <= 48) return 'Berkabut';
  if (code <= 57) return 'Gerimis';
  if (code <= 67) return 'Hujan';
  if (code <= 77) return 'Salju';
  if (code <= 82) return 'Hujan deras';
  if (code <= 86) return 'Badai salju';
  if (code <= 99) return 'Badai petir';
  return 'Tidak diketahui';
}
 
function getDayName(dateStr) {
  const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  return days[new Date(dateStr).getDay()];
}
 
function formatTime(date) {
  return date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
}
 
function showError(msg) {
  const box = document.getElementById('error-box');
  box.textContent = msg;
  box.style.display = 'block';
}
 
function hideError() {
  document.getElementById('error-box').style.display = 'none';
}
 
function setLoading(show) {
  document.getElementById('loading').style.display = show ? 'block' : 'none';
}
 
function hideResults() {
  document.getElementById('main-weather').style.display = 'none';
  document.getElementById('forecast-section').style.display = 'none';
}
 
function renderWeather(current, locationLabel) {
  const c = current;
  document.getElementById('city-display').textContent = locationLabel;
  document.getElementById('weather-desc').textContent = getWeatherDesc(c.weather_code);
  document.getElementById('weather-icon').textContent = getWeatherIcon(c.weather_code);
  document.getElementById('temp-display').textContent = Math.round(c.temperature_2m);
  document.getElementById('feels-like').textContent = `Terasa seperti ${Math.round(c.apparent_temperature)}°C`;
  document.getElementById('humidity').textContent = `${c.relative_humidity_2m}%`;
  document.getElementById('wind').textContent = `${Math.round(c.wind_speed_10m)} km/j`;
  document.getElementById('pressure').textContent = `${Math.round(c.surface_pressure)} hPa`;
  document.getElementById('visibility').textContent = c.visibility
    ? `${(c.visibility / 1000).toFixed(1)} km`
    : '— km';
 
  document.getElementById('last-updated').textContent = `Diperbarui: ${formatTime(new Date())}`;
  document.getElementById('main-weather').style.display = 'block';
}
 
function renderForecast(daily) {
  const d = daily;
  const grid = document.getElementById('forecast-grid');
  grid.innerHTML = '';
 
  for (let i = 0; i < 5; i++) {
    const item = document.createElement('div');
    item.className = 'forecast-item';
    item.innerHTML = `
      <div class="forecast-day">${getDayName(d.time[i])}</div>
      <div class="forecast-icon">${getWeatherIcon(d.weather_code[i])}</div>
      <div class="forecast-high">${Math.round(d.temperature_2m_max[i])}°</div>
      <div class="forecast-low">${Math.round(d.temperature_2m_min[i])}°</div>
    `;
    grid.appendChild(item);
  }
 
  document.getElementById('forecast-section').style.display = 'block';
}
 
async function fetchCoordinates(city) {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=id&format=json`;
  const res = await fetch(url);
  const data = await res.json();
 
  if (!data.results || data.results.length === 0) {
    throw new Error(`Kota "${city}" tidak ditemukan. Coba nama lain.`);
  }
 
  return data.results[0];
}
 
async function fetchWeatherData(latitude, longitude) {
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}` +
    `&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,surface_pressure,visibility` +
    `&daily=weather_code,temperature_2m_max,temperature_2m_min` +
    `&forecast_days=5&timezone=auto`;
 
  const res = await fetch(url);
  return await res.json();
}
 
async function searchWeather() {
  const city = document.getElementById('city-input').value.trim();
  if (!city) return;
 
  hideError();
  hideResults();
  setLoading(true);
 
  try {
    const { latitude, longitude, name, country, admin1 } = await fetchCoordinates(city);
 
    const weather = await fetchWeatherData(latitude, longitude);
 
    const locationLabel = admin1 ? `${name}, ${admin1}, ${country}` : `${name}, ${country}`;
    renderWeather(weather.current, locationLabel);
    renderForecast(weather.daily);
 
  } catch (err) {
    showError(err.message || 'Gagal mengambil data. Periksa koneksi internet kamu.');
  } finally {
    setLoading(false);
  }
}
 
function quickSearch(city) {
  document.getElementById('city-input').value = city;
  searchWeather();
}
 
document.getElementById('city-input').addEventListener('keydown', e => {
  if (e.key === 'Enter') searchWeather();
});
 
quickSearch('Jakarta');