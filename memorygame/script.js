/**
 * Memory Game Logic
 */

const gameBoard = document.getElementById('game-board');
const moveCountElem = document.getElementById('move-count');
const timerElem = document.getElementById('timer');
const restartBtn = document.getElementById('restart-btn');
const playAgainBtn = document.getElementById('play-again-btn');
const victoryModal = document.getElementById('victory-modal');
const finalMovesElem = document.getElementById('final-moves');
const finalTimeElem = document.getElementById('final-time');

// State variables
let cards = [];
let hasFlippedCard = false;
let lockBoard = false;
let firstCard, secondCard;
let moves = 0;
let timerStart = null;
let timerInterval = null;
let matchesFound = 0;
let gameStarted = false;

// Card Data (Emojis) - 8 pairs
const baseEmojis = ['🚀', '🌟', '🎮', '🍕', '🐱', '🌵', '💎', '🔥'];

// Initialize Game
function initGame() {
    // Reset state
    [hasFlippedCard, lockBoard] = [false, false];
    [firstCard, secondCard] = [null, null];
    moves = 0;
    matchesFound = 0;
    gameStarted = false;
    moveCountElem.textContent = moves;
    timerElem.textContent = "00:00";
    stopTimer();
    victoryModal.classList.add('hidden');

    // Clear board
    gameBoard.innerHTML = '';

    // Create new deck
    const deck = [...baseEmojis, ...baseEmojis];
    shuffle(deck);

    // Render cards
    deck.forEach(emoji => {
        const card = createCard(emoji);
        gameBoard.appendChild(card);
    });
}

function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

function createCard(emoji) {
    const card = document.createElement('div');
    card.classList.add('card');
    card.dataset.emoji = emoji;

    const frontFace = document.createElement('div');
    frontFace.classList.add('card-face', 'front');
    // Front face is the pattern, empty for now

    const backFace = document.createElement('div');
    backFace.classList.add('card-face', 'back');
    backFace.textContent = emoji;

    card.appendChild(frontFace);
    card.appendChild(backFace);

    card.addEventListener('click', flipCard);
    return card;
}

function flipCard() {
    if (lockBoard) return;
    if (this === firstCard) return;

    if (!gameStarted) {
        startTimer();
        gameStarted = true;
    }

    this.classList.add('flipped');

    if (!hasFlippedCard) {
        // First click
        hasFlippedCard = true;
        firstCard = this;
        return;
    }

    // Second click
    secondCard = this;
    incrementMoves();
    checkForMatch();
}

function incrementMoves() {
    moves++;
    moveCountElem.textContent = moves;
}

function checkForMatch() {
    let isMatch = firstCard.dataset.emoji === secondCard.dataset.emoji;

    isMatch ? disableCards() : unflipCards();
}

function disableCards() {
    firstCard.removeEventListener('click', flipCard);
    secondCard.removeEventListener('click', flipCard);

    // Visual feedback for match
    firstCard.classList.add('matched');
    secondCard.classList.add('matched');

    resetBoard();
    matchesFound++;

    if (matchesFound === baseEmojis.length) {
        setTimeout(handleWin, 500);
    }
}

function unflipCards() {
    lockBoard = true;

    setTimeout(() => {
        firstCard.classList.remove('flipped');
        secondCard.classList.remove('flipped');
        resetBoard();
    }, 1000);
}

function resetBoard() {
    [hasFlippedCard, lockBoard] = [false, false];
    [firstCard, secondCard] = [null, null];
}

function handleWin() {
    stopTimer();
    finalMovesElem.textContent = moves;
    finalTimeElem.textContent = timerElem.textContent;
    victoryModal.classList.remove('hidden');
}

function startTimer() {
    const startTime = Date.now();
    timerInterval = setInterval(() => {
        const elapsed = Math.floor((Date.now() - startTime) / 1000);
        const minutes = Math.floor(elapsed / 60).toString().padStart(2, '0');
        const seconds = (elapsed % 60).toString().padStart(2, '0');
        timerElem.textContent = `${minutes}:${seconds}`;
    }, 1000);
}

function stopTimer() {
    if (timerInterval) clearInterval(timerInterval);
}

// Event Listeners
restartBtn.addEventListener('click', initGame);
playAgainBtn.addEventListener('click', () => {
    victoryModal.classList.add('hidden');
    initGame();
});

// Start
initGame();
