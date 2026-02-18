const balance = document.getElementById('balance');
const money_plus = document.getElementById('money-plus');
const money_minus = document.getElementById('money-minus');
const list = document.getElementById('list');
const form = document.getElementById('form');
const text = document.getElementById('text');
const amount = document.getElementById('amount');
const category = document.getElementById('category');
const dateInput = document.getElementById('date');
const filterCategory = document.getElementById('filter-category');
const monthlySummaryList = document.getElementById('monthly-summary-list');

// Data state
let transactions = [];
try {
    const stored = localStorage.getItem('transactions');
    if (stored) {
        transactions = JSON.parse(stored);
    }
} catch (err) {
    console.error("Failed to load transactions", err);
    transactions = [];
}

// Set default date to today
dateInput.valueAsDate = new Date();

// Add transaction
function addTransaction(e) {
    e.preventDefault();

    if (text.value.trim() === '' || amount.value.trim() === '' || dateInput.value.trim() === '') {
        alert('Please add text, amount and date');
        return;
    }

    const transaction = {
        id: generateID(),
        text: text.value,
        amount: +amount.value,
        category: category.value,
        date: dateInput.value
    };

    transactions.push(transaction);

    addTransactionDOM(transaction);
    updateValues();
    updateMonthlySummary();
    updateLocalStorage();

    text.value = '';
    amount.value = '';
}

// Generate random ID
function generateID() {
    return Math.floor(Math.random() * 100000000);
}

// Add transactions to DOM list
function addTransactionDOM(transaction) {
    // Get sign
    const sign = transaction.amount < 0 ? '-' : '+';

    const item = document.createElement('li');

    // Add class based on value
    item.classList.add(transaction.amount < 0 ? 'minus' : 'plus');

    item.innerHTML = `
    <div class="info">
        <span class="fw-bold">${transaction.text}</span>
        <span class="category-tag">${transaction.category}</span>
        <span class="date-tag">${new Date(transaction.date + 'T00:00:00').toLocaleDateString()}</span>
    </div>
    <span>${sign}${formatMoney(Math.abs(transaction.amount))}</span>
    <button class="delete-btn" onclick="removeTransaction(${transaction.id})">x</button>
  `;

    list.appendChild(item);
}

// Update the balance, income and expense
function updateValues() {
    const amounts = transactions.map(transaction => transaction.amount);

    // Reduce to calculate total balance
    const total = amounts.reduce((acc, item) => (acc += item), 0);

    // Filter and Reduce for Income
    const income = amounts
        .filter(item => item > 0)
        .reduce((acc, item) => (acc += item), 0);

    // Filter and Reduce for Expense
    const expense = (
        amounts.filter(item => item < 0).reduce((acc, item) => (acc += item), 0) *
        -1
    );

    balance.innerText = `${total < 0 ? '-' : ''}${formatMoney(Math.abs(total))}`;
    money_plus.innerText = `+${formatMoney(income)}`;
    money_minus.innerText = `-${formatMoney(expense)}`;
}

// Format number as currency
function formatMoney(number) {
    return '$' + number.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,');
}

// Remove transaction by ID
function removeTransaction(id) {
    transactions = transactions.filter(transaction => transaction.id !== id);

    updateLocalStorage();
    init();
}

// Update Local Storage Transactions
function updateLocalStorage() {
    localStorage.setItem('transactions', JSON.stringify(transactions));
}

// Filter Transactions
function filterTransactions() {
    const selectedCategory = filterCategory.value;
    list.innerHTML = '';

    const filteredTransactions = selectedCategory === 'all'
        ? transactions
        : transactions.filter(t => t.category === selectedCategory);

    filteredTransactions.forEach(addTransactionDOM);
}

// Calculate Monthly Summary
function updateMonthlySummary() {
    const monthlyData = {};

    transactions.forEach(transaction => {
        // Fix timezone issue by appending time
        const date = new Date(transaction.date + 'T00:00:00');
        const monthYear = date.toLocaleString('default', { month: 'long', year: 'numeric' });
        // Create a sortable key format: YYYY-MM
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const sortKey = `${year}-${month}`;

        if (!monthlyData[sortKey]) {
            monthlyData[sortKey] = {
                label: monthYear,
                income: 0,
                expense: 0
            };
        }

        if (transaction.amount > 0) {
            monthlyData[sortKey].income += transaction.amount;
        } else {
            monthlyData[sortKey].expense += Math.abs(transaction.amount);
        }
    });

    // Render to DOM
    monthlySummaryList.innerHTML = '';

    // Sort keys (YYYY-MM) in descending order (newest first)
    Object.keys(monthlyData)
        .sort((a, b) => b.localeCompare(a))
        .forEach(key => {
            const { label, income, expense } = monthlyData[key];
            const savings = income - expense;

            const el = document.createElement('div');
            el.className = 'monthly-item';
            el.innerHTML = `
                <span>${label}</span>
                <span>
                    <span style="color: var(--success-color)">+${formatMoney(income)}</span> / 
                    <span style="color: var(--danger-color)">-${formatMoney(expense)}</span>
                    <span style="font-weight:bold; margin-left:5px;">Net: ${formatMoney(savings)}</span>
                </span>
            `;
            monthlySummaryList.appendChild(el);
        });
}

// Init app
function init() {
    list.innerHTML = '';
    // Check current filter state
    filterTransactions();
    updateValues();
    updateMonthlySummary();
}

// Event Listeners
form.addEventListener('submit', addTransaction);
filterCategory.addEventListener('change', filterTransactions);

// Expose remove function globally for inline onclick
window.removeTransaction = removeTransaction;

init();
