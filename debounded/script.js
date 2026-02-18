const searchInput = document.getElementById('search-input');
const resultsContainer = document.getElementById('results');
const spinner = document.getElementById('spinner');

// Mock Data Source
const mockData = [
    "Apple", "Application", "Aptitude", "Appendix",
    "Banana", "Bandwidth", "Balance", "Ball",
    "Cherry", "Cat", "Category", "Camera",
    "Date", "Database", "Dashboard", "Data",
    "Elephant", "Element", "Elastic", "Electricity",
    "Frog", "Frame", "Franchise", "Frequency"
];

// Debounce Function
function debounce(func, delay) {
    let timeoutId;
    return function (...args) {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => {
            func.apply(this, args);
        }, delay);
    };
}

// Mock API Call with AbortController Support
async function fetchResults(query, signal) {
    // Simulate network delay (random between 300ms and 1500ms)
    const delay = Math.floor(Math.random() * 1200) + 300;
    
    return new Promise((resolve, reject) => {
        const timeout = setTimeout(() => {
            if (signal.aborted) {
                reject(new DOMException("Aborted", "AbortError"));
                return;
            }
            
            const filtered = mockData.filter(item => 
                item.toLowerCase().includes(query.toLowerCase())
            );
            resolve(filtered);
        }, delay);

        // Listen for abort signal
        signal.addEventListener('abort', () => {
            clearTimeout(timeout);
            reject(new DOMException("Aborted", "AbortError"));
        });
    });
}

function displayResults(results) {
    resultsContainer.innerHTML = '';
    
    if (results.length === 0) {
        resultsContainer.innerHTML = '<div class="no-results">No results found</div>';
        return;
    }

    results.forEach(item => {
        const div = document.createElement('div');
        div.className = 'result-item';
        div.textContent = item;
        resultsContainer.appendChild(div);
    });
}

// Search Logic Controller
let currentController = null;

async function handleSearch(e) {
    const query = e.target.value.trim();
    
    // Clear previous results/state immediately if empty
    if (!query) {
        resultsContainer.innerHTML = '';
        spinner.classList.add('hidden');
        if (currentController) {
            currentController.abort(); // Cancel any pending request
        }
        return;
    }

    // Cancel the previous request if it exists
    if (currentController) {
        currentController.abort();
    }

    // Create a new AbortController for the new request
    currentController = new AbortController();
    const { signal } = currentController;

    // Show loading spinner
    spinner.classList.remove('hidden');
    resultsContainer.innerHTML = ''; // Optional: clear old results or keep them until new ones arrive

    try {
        console.log(`Searching for: "${query}"...`);
        const results = await fetchResults(query, signal);
        displayResults(results);
        console.log(`Results for "${query}":`, results);
    } catch (error) {
        if (error.name === 'AbortError') {
            console.log(`Request for "${query}" was aborted.`);
        } else {
            console.error("Search error:", error);
            resultsContainer.innerHTML = '<div class="no-results">Error occurred</div>';
        }
    } finally {
        // Hide spinner only if this is the request that finished (not if we aborted this one for a newer one)
        // Actually, logic is tricky: if we aborted, we probably don't want to hide spinner if a NEW request just started.
        // However, since handleSearch handles the *start* of the new request, the new request will have unhidden the spinner.
        // If this request finishes (success or abort), we should check if *this* controller is still the current one?
        
        // Simpler approach:
        // If this request was aborted, it means a new one has likely started (or we cleared), so we let the new one manage the spinner.
        // If it wasn't aborted, we are done.
        
        if (!signal.aborted) {
            spinner.classList.add('hidden');
            currentController = null; 
        }
    }
}

// Attach debounced event listener
const debouncedSearch = debounce(handleSearch, 500);

searchInput.addEventListener('input', debouncedSearch);
