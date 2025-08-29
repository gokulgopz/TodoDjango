const API_BASE_URL = 'http://127.0.0.1:8000/api';
let todos = [];
let currentFilter = 'all';

// DOM Elements
const todoForm = document.getElementById('todoForm');
const todoTitle = document.getElementById('todoTitle');
const todoDescription = document.getElementById('todoDescription');
const todoList = document.getElementById('todoList');

// Event Listeners
todoForm.addEventListener('submit', addTodo);

// Initialize app
document.addEventListener('DOMContentLoaded', function() {
    loadTodos();
});

// Load todos from API
async function loadTodos() {
    try {
        const response = await fetch(`${API_BASE_URL}/todo-list/`);
        todos = await response.json();
        renderTodos();
    } catch (error) {
        console.error('Error loading todos:', error);
        showNotification('Error loading todos', 'error');
    }
}

// Add new todo
async function addTodo(e) {
    e.preventDefault();
    
    const newTodo = {
        title: todoTitle.value.trim(),
        description: todoDescription.value.trim(),
        completed: false
    };

    if (!newTodo.title || !newTodo.description) {
        showNotification('Please fill in both title and description', 'warning');
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/todo-list/`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(newTodo)
        });

        if (response.ok) {
            const createdTodo = await response.json();
            todos.unshift(createdTodo);
            renderTodos();
            todoForm.reset();
            showNotification('Todo added successfully!', 'success');
        }
    } catch (error) {
        console.error('Error adding todo:', error);
        showNotification('Error adding todo', 'error');
    }
}

// Toggle todo completion
async function toggleTodo(id) {
    const todo = todos.find(t => t.id === id);
    if (!todo) return;

    const updatedTodo = { ...todo, completed: !todo.completed };

    try {
        const response = await fetch(`${API_BASE_URL}/todo-detail/${id}/`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(updatedTodo)
        });

        if (response.ok) {
            todo.completed = !todo.completed;
            renderTodos();
            showNotification('Todo updated!', 'info');
        }
    } catch (error) {
        console.error('Error updating todo:', error);
        showNotification('Error updating todo', 'error');
    }
}

// Delete todo
async function deleteTodo(id) {
    if (!confirm('Are you sure you want to delete this todo?')) return;

    try {
        const response = await fetch(`${API_BASE_URL}/todo-detail/${id}/`, {
            method: 'DELETE'
        });

        if (response.ok) {
            todos = todos.filter(t => t.id !== id);
            renderTodos();
            showNotification('Todo deleted!', 'success');
        }
    } catch (error) {
        console.error('Error deleting todo:', error);
        showNotification('Error deleting todo', 'error');
    }
}

// Filter todos
function showTodos(filter) {
    currentFilter = filter;
    
    // Update active button
    document.querySelectorAll('.btn-group .btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
    
    renderTodos();
}

// Render todos based on current filter
function renderTodos() {
    let filteredTodos = todos;
    
    if (currentFilter === 'completed') {
        filteredTodos = todos.filter(todo => todo.completed);
    } else if (currentFilter === 'pending') {
        filteredTodos = todos.filter(todo => !todo.completed);
    }

    if (filteredTodos.length === 0) {
        todoList.innerHTML = `
            <div class="text-center py-4">
                <p class="text-muted">No todos found</p>
            </div>
        `;
        return;
    }
todoList.innerHTML = filteredTodos.map(todo => `
        <div class="todo-item fade-in ${todo.completed ? 'todo-completed' : ''}">
            <div class="row align-items-center">
                <div class="col-md-8">
                    <h5 class="todo-title mb-1">${todo.title}</h5>
                    <p class="text-muted mb-0">${todo.description}</p>
                    <small class="text-muted">Created: ${new Date(todo.created_at).toLocaleDateString()}</small>
                </div>
                <div class="col-md-4 text-end">
                    <button class="btn btn-sm ${todo.completed ? 'btn-warning' : 'btn-success'} me-2" 
                            onclick="toggleTodo(${todo.id})">
                        ${todo.completed ? 'Undo' : 'Complete'}
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="deleteTodo(${todo.id})">
                        Delete
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

// Show notification
function showNotification(message, type) {
    // Create a simple notification
    const notification = document.createElement('div');
    notification.className = `alert alert-${type === 'error' ? 'danger' : type} position-fixed`;
    notification.style.cssText = 'top: 20px; right: 20px; z-index: 9999; min-width: 300px;';
    notification.innerHTML = `
        ${message}
        <button type="button" class="btn-close" onclick="this.parentElement.remove()"></button>
    `;
    
    document.body.appendChild(notification);
    
    // Auto remove after 3 seconds
    setTimeout(() => {
        if (notification.parentElement) {
            notification.remove();
        }
    }, 3000);
}