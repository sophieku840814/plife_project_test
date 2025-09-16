const API_URL = "https://你的-backend-render-url.onrender.com/tasks";

let inboxTasks = [];
let todayTasks = [];
let doneTasks = [];

async function fetchTasks() {
  const res = await fetch(API_URL);
  const data = await res.json();
  inboxTasks = data.filter(t => t.type === "inbox");
  todayTasks = data.filter(t => t.type === "today");
  doneTasks = data.filter(t => t.type === "done");
  renderTasks();
}

function renderTasks() {
  const inboxList = document.getElementById('inboxList');
  inboxList.innerHTML = '';
  inboxTasks.forEach(task => {
    const li = document.createElement('li');
    li.textContent = task.title;
    const btn = document.createElement('button');
    btn.textContent = '→Today';
    btn.onclick = () => moveToToday(task.id);
    li.appendChild(btn);
    inboxList.appendChild(li);
  });

  const todayList = document.getElementById('todayList');
  todayList.innerHTML = '';
  todayTasks.slice(0,3).forEach(task => {
    const li = document.createElement('li');
    li.textContent = task.title + ' (' + task.date + ')';
    const btn = document.createElement('button');
    btn.textContent = '完成';
    btn.onclick = () => completeToday(task.id);
    li.appendChild(btn);
    todayList.appendChild(li);
  });

  const doneList = document.getElementById('doneList');
  doneList.innerHTML = '';
  doneTasks.forEach(task => {
    const li = document.createElement('li');
    li.textContent = task.title + ' (' + task.date + ')';
    doneList.appendChild(li);
  });
}

async function addInboxTask() {
  const input = document.getElementById('inboxInput');
  if (!input.value.trim()) return;
  await fetch(API_URL, { method: 'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ title: input.value.trim(), type:"inbox", date:new Date().toISOString().split('T')[0] }) });
  input.value='';
  fetchTasks();
}

async function addTodayTask() {
  const input = document.getElementById('todayInput');
  if (!input.value.trim()) return;
  await fetch(API_URL, { method: 'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ title: input.value.trim(), type:"today", date:new Date().toISOString().split('T')[0] }) });
  input.value='';
  fetchTasks();
}

async function moveToToday(id) {
  await fetch(`${API_URL}/${id}`, { method:'PUT', headers:{'Content-Type':'application/json'}, body:JSON.stringify({ type:"today" }) });
  fetchTasks();
}

async function completeToday(id) {
  await fetch(`${API_URL}/${id}`, { method:'PUT', headers:{'Content-Type':'application/json'}, body:JSON.stringify({ type:"done" }) });
  fetchTasks();
}

fetchTasks();
