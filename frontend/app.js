// Detect API base URL
// In development, you might run backend on localhost:5000 and frontend on another port.
// In production, Nginx reverse-proxies /api to the backend, so same-origin works.
const API_BASE = window.location.origin.includes('localhost') || window.location.origin.includes('127.0.0.1')
  ? 'http://localhost:5000/api'
  : '/api';

// DOM Elements
const taskForm = document.getElementById('task-form');
const taskTitle = document.getElementById('task-title');
const taskDesc = document.getElementById('task-desc');
const pendingList = document.getElementById('pending-list');
const completedList = document.getElementById('completed-list');
const pendingCount = document.getElementById('pending-count');
const completedCount = document.getElementById('completed-count');

// Fetch and render all tasks
async function fetchTasks() {
  try {
    const response = await fetch(`${API_BASE}/tasks`);
    if (!response.ok) throw new Error('Failed to fetch tasks');
    const tasks = await response.json();
    renderTasks(tasks);
  } catch (error) {
    console.error('Error fetching tasks:', error);
  }
}

// Create a task card HTML element
function createTaskCard(task) {
  const isPending = task.status === 'pending';
  
  const card = document.createElement('div');
  card.className = 'task-item';
  card.innerHTML = `
    <h3>${escapeHTML(task.title)}</h3>
    <p>${escapeHTML(task.description || 'No description provided')}</p>
    <div class="task-footer">
      <span class="badge ${isPending ? '' : 'badge-success'}">${task.status}</span>
      <div class="task-actions">
        ${isPending ? `
          <button class="btn-icon success" onclick="completeTask(${task.id})" title="Complete Task">
            ✓
          </button>
        ` : ''}
        <button class="btn-icon delete" onclick="deleteTask(${task.id})" title="Delete Task">
          ✕
        </button>
      </div>
    </div>
  `;
  return card;
}

// Render tasks into their respective lists
function renderTasks(tasks) {
  pendingList.innerHTML = '';
  completedList.innerHTML = '';
  
  let pCount = 0;
  let cCount = 0;

  tasks.forEach(task => {
    const card = createTaskCard(task);
    if (task.status === 'pending') {
      pendingList.appendChild(card);
      pCount++;
    } else {
      completedList.appendChild(card);
      cCount++;
    }
  });

  pendingCount.textContent = pCount;
  completedCount.textContent = cCount;
}

// Add a task
taskForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const title = taskTitle.value.trim();
  const description = taskDesc.value.trim();

  if (!title) return;

  try {
    const response = await fetch(`${API_BASE}/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, description })
    });

    if (response.ok) {
      taskTitle.value = '';
      taskDesc.value = '';
      await fetchTasks();
    } else {
      console.error('Failed to create task');
    }
  } catch (error) {
    console.error('Error creating task:', error);
  }
});

// Complete a task
async function completeTask(id) {
  try {
    const response = await fetch(`${API_BASE}/tasks/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'completed' })
    });
    if (response.ok) {
      await fetchTasks();
    }
  } catch (error) {
    console.error('Error completing task:', error);
  }
}

// Delete a task
async function deleteTask(id) {
  if (!confirm('Are you sure you want to delete this task?')) return;
  try {
    const response = await fetch(`${API_BASE}/tasks/${id}`, {
      method: 'DELETE'
    });
    if (response.ok) {
      await fetchTasks();
    }
  } catch (error) {
    console.error('Error deleting task:', error);
  }
}

// Helper to escape HTML tags to prevent XSS
function escapeHTML(str) {
  return str.replace(/[&<>'"]/g, 
    tag => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;'
    }[tag] || tag)
  );
}

// Initial fetch
fetchTasks();
window.completeTask = completeTask;
window.deleteTask = deleteTask;
