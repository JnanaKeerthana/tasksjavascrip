document.addEventListener('DOMContentLoaded', () => {
    // State Management
    let state = {
        todo: [],
        doing: [],
        done: []
    };

    // DOM Elements
    const columns = {
        todo: document.getElementById('todo-list'),
        doing: document.getElementById('doing-list'),
        done: document.getElementById('done-list')
    };

    const counts = {
        todo: document.querySelector('#todo-column .task-count'),
        doing: document.querySelector('#doing-column .task-count'),
        done: document.querySelector('#done-column .task-count')
    };

    // Load state from local storage
    function loadState() {
        const savedState = localStorage.getItem('kanbanState');
        if (savedState) {
            try {
                state = JSON.parse(savedState);
            } catch (e) {
                console.error('Failed to parse saved state', e);
            }
        }
        renderBoard();
    }

    // Save state to local storage
    function saveState() {
        localStorage.setItem('kanbanState', JSON.stringify(state));
    }

    // Render the board based on current state
    function renderBoard() {
        // Clear all columns
        Object.keys(columns).forEach(key => {
            columns[key].innerHTML = '';
            // Update counts
            counts[key].textContent = state[key].length;
        });

        // Render tasks
        Object.keys(state).forEach(key => {
            state[key].forEach((taskText, index) => {
                const taskCard = createTaskElement(taskText, key, index);
                columns[key].appendChild(taskCard);
            });
        });
    }

    // Create a task DOM element
    function createTaskElement(text, status, index) {
        const card = document.createElement('div');
        card.className = 'task-card';
        card.draggable = true;
        card.dataset.status = status;
        card.dataset.index = index;
        
        const content = document.createElement('p');
        content.className = 'task-content';
        content.textContent = text;
        
        card.appendChild(content);

        // Drag Events
        card.addEventListener('dragstart', handleDragStart);
        card.addEventListener('dragend', handleDragEnd);

        return card;
    }

    // Drag and Drop Logic
    let draggedItem = null;
    let sourceStatus = null;
    let sourceIndex = null;

    function handleDragStart(e) {
        draggedItem = this;
        sourceStatus = this.dataset.status;
        sourceIndex = parseInt(this.dataset.index);
        
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', JSON.stringify({
            status: sourceStatus,
            index: sourceIndex,
            text: state[sourceStatus][sourceIndex]
        }));

        setTimeout(() => {
            this.classList.add('dragging');
        }, 0);
    }

    function handleDragEnd(e) {
        this.classList.remove('dragging');
        draggedItem = null;
        sourceStatus = null;
        sourceIndex = null;
        
        document.querySelectorAll('.task-list').forEach(list => {
            list.classList.remove('drag-over');
        });
    }

    // Column range for drop listeners
    document.querySelectorAll('.task-list').forEach(list => {
        list.addEventListener('dragover', handleDragOver);
        list.addEventListener('dragenter', handleDragEnter);
        list.addEventListener('dragleave', handleDragLeave);
        list.addEventListener('drop', handleDrop);
    });

    function handleDragOver(e) {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
    }

    function handleDragEnter(e) {
        e.preventDefault();
        this.classList.add('drag-over');
    }

    function handleDragLeave(e) {
        this.classList.remove('drag-over');
    }

    function handleDrop(e) {
        e.preventDefault();
        this.classList.remove('drag-over');
        
        const targetColumnId = this.id;
        const targetStatus = targetColumnId.replace('-list', '');

        if (!draggedItem) return;

        // Logic to move item in state
        const itemText = state[sourceStatus][sourceIndex];

        // Remove from source
        state[sourceStatus].splice(sourceIndex, 1);
        
        // Add to target
        // Optional: Implement specific position drop. For now, append to end.
        state[targetStatus].push(itemText);

        saveState();
        renderBoard();
    }

    // Global functions for UI interaction (attached to window since specific functions are called via onclick in HTML)
    window.showInput = function(column) {
        document.getElementById(`${column}-input-wrapper`).classList.remove('hidden');
        document.querySelector(`#${column}-input-wrapper textarea`).focus();
    };

    window.hideInput = function(column) {
        document.getElementById(`${column}-input-wrapper`).classList.add('hidden');
        document.querySelector(`#${column}-input-wrapper textarea`).value = '';
    };

    window.addTask = function(column) {
        const input = document.querySelector(`#${column}-input-wrapper textarea`);
        const text = input.value.trim();
        
        if (text) {
            state[column].push(text);
            saveState();
            renderBoard();
            hideInput(column);
        }
    };

    // Reset Board
    document.getElementById('reset-board').addEventListener('click', () => {
        if(confirm('Are you sure you want to clear all tasks?')) {
            state = {
                todo: [],
                doing: [],
                done: []
            };
            saveState();
            renderBoard();
        }
    });

    // Initial Load
    loadState();
});
