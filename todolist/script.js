document.addEventListener('DOMContentLoaded', () => {
    // Selectors
    const todoInput = document.getElementById('todo-input');
    const addBtn = document.getElementById('add-btn');
    const todoList = document.getElementById('todo-list');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const taskStats = document.getElementById('task-stats');

    // State
    let todos = JSON.parse(localStorage.getItem('todos')) || [];
    let currentFilter = 'all';

    // Initialization
    render();

    // Event Listeners
    addBtn.addEventListener('click', handleAddTodo);
    
    todoInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleAddTodo();
    });

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Update active state
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            // Update filter and render
            currentFilter = btn.dataset.filter;
            render();
        });
    });

    todoList.addEventListener('click', (e) => {
        const item = e.target.closest('.todo-item');
        if (!item) return;
        const id = parseInt(item.dataset.id);

        if (e.target.closest('.delete')) {
            deleteTodo(id);
        } else if (e.target.closest('.edit')) {
            startEdit(id);
        } else if (e.target.closest('.todo-checkbox') || e.target.closest('.todo-text')) {
            toggleTodo(id);
        }
    });

    // Functions
    function save() {
        localStorage.setItem('todos', JSON.stringify(todos));
        updateStats();
    }

    function updateStats() {
        const remaining = todos.filter(t => !t.completed).length;
        taskStats.textContent = `${remaining} task${remaining !== 1 ? 's' : ''} remaining`;
    }

    function handleAddTodo() {
        const text = todoInput.value.trim();
        if (!text) return;

        const newTodo = {
            id: Date.now(),
            text: text,
            completed: false
        };

        todos.push(newTodo);
        save();
        render();
        todoInput.value = '';
        todoInput.focus();
    }

    function deleteTodo(id) {
        todos = todos.filter(t => t.id !== id);
        save();
        render();
    }

    function toggleTodo(id) {
        todos = todos.map(t => 
            t.id === id ? { ...t, completed: !t.completed } : t
        );
        save();
        render();
    }

    function startEdit(id) {
        const todo = todos.find(t => t.id === id);
        if (!todo) return;
        
        // Find element
        const item = document.querySelector(`.todo-item[data-id="${id}"]`);
        if (!item) return;

        // Create edit input
        const textSpan = item.querySelector('.todo-text');
        const input = document.createElement('input');
        input.type = 'text';
        input.value = todo.text;
        input.className = 'edit-input';
        
        // Replace text with input
        item.replaceChild(input, textSpan);
        input.focus();

        // Handle save on blur or enter
        const saveEdit = () => {
            const newText = input.value.trim();
            if (newText) {
                todos = todos.map(t => t.id === id ? { ...t, text: newText } : t);
                save();
            }
            render();
        };

        input.addEventListener('blur', saveEdit);
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                input.blur();
            }
        });
    }

    function render() {
        todoList.innerHTML = '';
        
        const filteredTodos = todos.filter(todo => {
            if (currentFilter === 'completed') return todo.completed;
            if (currentFilter === 'pending') return !todo.completed;
            return true;
        });

        filteredTodos.forEach(todo => {
            const li = document.createElement('li');
            li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
            li.dataset.id = todo.id;
            
            li.innerHTML = `
                <div class="todo-checkbox ${todo.completed ? 'checked' : ''}"></div>
                <span class="todo-text">${escapeHtml(todo.text)}</span>
                <div class="actions">
                    <button class="action-btn edit" aria-label="Edit">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                    </button>
                    <button class="action-btn delete" aria-label="Delete">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                    </button>
                </div>
            `;
            
            todoList.appendChild(li);
        });
        
        updateStats();
    }

    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
});
