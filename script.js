// let & const declarations
const MAX_TASKS = 20; 
let tasks = [];
let currentFilter = 'all';

// DOM Elements
const taskForm = document.getElementById('task-form');
const taskInput = document.getElementById('task-input');
const taskList = document.getElementById('task-list');
const filterBtns = document.querySelectorAll('.filter-btn');

// 1. Fetch initial tasks using async/await and try/catch (Simulating API load)
async function fetchInitialTasks() {
    // Check if we already have tasks in localStorage
    const savedTasks = localStorage.getItem('tasks');
    if (savedTasks) {
        tasks = JSON.parse(savedTasks);
        renderTasks();
        return;
    }

    try {
        const response = await fetch('https://jsonplaceholder.typicode.com/todos?_limit=5');
        const data = await response.json();
        
        // Map API data to our task shape { id, title, completed }
        tasks = data.map(item => ({
            id: item.id,
            title: item.title,
            completed: item.completed
        }));

        saveAndRender();
    } catch (error) {
        console.error("Failed to fetch tasks:", error);
    }
}

// 2. Save to localStorage using JSON.stringify
function saveToLocalStorage() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// Helper to save and re-render
function saveAndRender() {
    saveToLocalStorage();
    renderTasks();
}

// 3. Add Task using Spread operator (without mutating original array)
function addTask(e) {
    e.preventDefault();
    const title = taskInput.value.trim();
    if (!title) return;

    if (tasks.length >= MAX_TASKS) {
        alert("Max tasks reached!");
        return;
    }

    const newTask = {
        id: Date.now(), // unique id
        title: title,
        completed: false
    };

    // Spread operator implementation
    tasks = [...tasks, newTask];
    
    taskInput.value = '';
    saveAndRender();
}

// 4. Toggle task status immutably
function toggleTaskStatus(id) {
    tasks = tasks.map(task => {
        if (task.id === id) {
            return { ...task, completed: !task.completed }; // Immutably update status
        }
        return task;
    });
    saveAndRender();
}

// 5. Delete task using .filter()
function deleteTask(id) {
    tasks = tasks.filter(task => task.id !== id);
    saveAndRender();
}

// 6. Render Tasks using .map(), .filter(), Destructuring, and Template Literals
function renderTasks() {
    // Filter tasks based on currentFilter ('all', 'pending', 'done')
    const filteredTasks = tasks.filter(task => {
        if (currentFilter === 'pending') return !task.completed;
        if (currentFilter === 'done') return task.completed;
        return true; // 'all'
    });

    // Generate HTML using .map() and template literals
    taskList.innerHTML = filteredTasks.map(task => {
        // Destructuring task object
        const { id, title, completed } = task;

        return `
            <li class="task-item">
                <span style="text-decoration: ${completed ? 'line-through' : 'none'}; color: ${completed ? '#888' : '#fff'};">
                    ${title}
                </span>
                <div class="task-actions">
                    <!-- Ternary Operator for status rendering -->
                    <span class="status" onclick="toggleTaskStatus(${id})">
                        ${completed ? '✅ Done' : '⏳ Pending'}
                    </span>
                    <button class="delete-btn" onclick="deleteTask(${id})">X</button>
                </div>
            </li>
        `;
    }).join('');
}

// Event Listeners
taskForm.addEventListener('submit', addTask);

// Filter buttons event listener (Arrow functions)
filterBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
        filterBtns.forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        currentFilter = e.target.getAttribute('data-filter');
        renderTasks();
    });
});

// Run on load
fetchInitialTasks();