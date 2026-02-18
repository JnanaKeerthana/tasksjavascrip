const timeDisplay = document.getElementById('timeDisplay');
const startStopBtn = document.getElementById('startStopBtn');
const lapBtn = document.getElementById('lapBtn');
const resetBtn = document.getElementById('resetBtn');
const lapsList = document.getElementById('lapsList');

let startTime = 0;
let elapsedTime = 0;
let timerInterval;
let isRunning = false;
let lapCounter = 1;

function formatTime(time) {
    const date = new Date(time);
    const hours = String(Math.floor(time / (1000 * 60 * 60))).padStart(2, '0');
    const minutes = String(date.getUTCMinutes()).padStart(2, '0');
    const seconds = String(date.getUTCSeconds()).padStart(2, '0');
    const milliseconds = String(date.getUTCMilliseconds()).padStart(3, '0');
    return `${hours}:${minutes}:${seconds}.${milliseconds}`;
}

function updateTime() {
    const now = Date.now();
    const time = now - startTime + elapsedTime;
    timeDisplay.textContent = formatTime(time);
}

function startStop() {
    if (isRunning) {
        // Stop
        clearInterval(timerInterval);
        elapsedTime += Date.now() - startTime;
        startStopBtn.textContent = 'Start';
        startStopBtn.classList.remove('stop');
        startStopBtn.classList.add('start');
        isRunning = false;
        lapBtn.disabled = true;
        resetBtn.disabled = false;
    } else {
        // Start
        startTime = Date.now();
        timerInterval = setInterval(updateTime, 10);
        startStopBtn.textContent = 'Stop';
        startStopBtn.classList.remove('start');
        startStopBtn.classList.add('stop');
        isRunning = true;
        lapBtn.disabled = false;
        resetBtn.disabled = true;
    }
}

function reset() {
    clearInterval(timerInterval);
    startTime = 0;
    elapsedTime = 0;
    isRunning = false;
    lapCounter = 1;
    timeDisplay.textContent = '00:00:00.000';
    startStopBtn.textContent = 'Start';
    startStopBtn.classList.remove('stop');
    startStopBtn.classList.add('start');
    lapsList.innerHTML = '';
    lapBtn.disabled = true;
    resetBtn.disabled = true;
}

function lap() {
    if (!isRunning) return;

    const now = Date.now();
    const time = now - startTime + elapsedTime;
    const lapTime = formatTime(time);

    const li = document.createElement('li');
    li.innerHTML = `<span>Lap ${lapCounter}</span> <span>${lapTime}</span>`;
    lapsList.prepend(li); // Add new lap to the top
    lapCounter++;
}

startStopBtn.addEventListener('click', startStop);
resetBtn.addEventListener('click', reset);
lapBtn.addEventListener('click', lap);
