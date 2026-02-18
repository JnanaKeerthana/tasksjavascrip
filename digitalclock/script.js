const timeElement = document.getElementById('time');
const ampmElement = document.getElementById('ampm');
const dateElement = document.getElementById('date');
const formatToggle = document.getElementById('formatToggle');
const themeToggle = document.getElementById('themeToggle');

let is24Hour = false;
let isDarkMode = false;

function updateClock() {
    const now = new Date();
    let hours = now.getHours();
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    let ampm = '';

    if (!is24Hour) {
        ampm = hours >= 12 ? 'PM' : 'AM';
        hours = hours % 12;
        hours = hours ? hours : 12; // the hour '0' should be '12'
    }

    hours = String(hours).padStart(2, '0');

    timeElement.textContent = `${hours}:${minutes}:${seconds}`;
    ampmElement.textContent = ampm;

    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    dateElement.textContent = now.toLocaleDateString(undefined, options);
}

function toggleFormat() {
    is24Hour = !is24Hour;
    formatToggle.textContent = is24Hour ? '12h' : '24h';
    updateClock();
}

function toggleTheme() {
    isDarkMode = !isDarkMode;
    document.body.classList.toggle('dark-mode', isDarkMode);
    themeToggle.textContent = isDarkMode ? 'Light Mode' : 'Dark Mode';
}

formatToggle.addEventListener('click', toggleFormat);
themeToggle.addEventListener('click', toggleTheme);

// Initialize clock immediately and update every second
updateClock();
setInterval(updateClock, 1000);
