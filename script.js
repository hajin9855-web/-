const form = document.querySelector("#taskForm");
const subjectInput = document.querySelector("#subjectInput");
const taskInput = document.querySelector("#taskInput");
const dateInput = document.querySelector("#dateInput");
const timeInput = document.querySelector("#timeInput");
const priorityInput = document.querySelector("#priorityInput");
const taskList = document.querySelector("#taskList");
const emptyMessage = document.querySelector("#emptyMessage");
const filterButtons = document.querySelectorAll(".filter");
const totalCount = document.querySelector("#totalCount");
const doneCount = document.querySelector("#doneCount");
const progressRate = document.querySelector("#progressRate");
const todayDate = document.querySelector("#todayDate");
const timerDisplay = document.querySelector("#timerDisplay");
const timerMinutes = document.querySelector("#timerMinutes");
const timerStart = document.querySelector("#timerStart");
const timerReset = document.querySelector("#timerReset");

let tasks = JSON.parse(localStorage.getItem("studyPlannerTasks")) || [];
let currentFilter = "all";
let timerSeconds = 25 * 60;
let timerId = null;

const today = new Date();
const yyyy = today.getFullYear();
const mm = String(today.getMonth() + 1).padStart(2, "0");
const dd = String(today.getDate()).padStart(2, "0");
const todayValue = `${yyyy}-${mm}-${dd}`;

dateInput.value = todayValue;
todayDate.textContent = `${yyyy}.${mm}.${dd}`;

function saveTasks() {
  localStorage.setItem("studyPlannerTasks", JSON.stringify(tasks));
}

function getPriorityText(priority) {
  if (priority === "high") return "높음";
  if (priority === "low") return "낮음";
  return "보통";
}

function getVisibleTasks() {
  if (currentFilter === "active") {
    return tasks.filter((task) => !task.done);
  }

  if (currentFilter === "done") {
    return tasks.filter((task) => task.done);
  }

  return tasks;
}

function updateSummary() {
  const done = tasks.filter((task) => task.done).length;
  const total = tasks.length;
  const rate = total === 0 ? 0 : Math.round((done / total) * 100);

  totalCount.textContent = total;
  doneCount.textContent = done;
  progressRate.textContent = `${rate}%`;
}

function renderTasks() {
  taskList.innerHTML = "";

  const visibleTasks = getVisibleTasks().sort((a, b) => {
    const aTime = `${a.date} ${a.time || "23:59"}`;
    const bTime = `${b.date} ${b.time || "23:59"}`;
    return aTime.localeCompare(bTime);
  });

  emptyMessage.hidden = visibleTasks.length > 0;

  visibleTasks.forEach((task) => {
    const item = document.createElement("li");
    item.className = `task-item${task.done ? " done" : ""}`;

    const checkbox = document.createElement("input");
    checkbox.className = "check";
    checkbox.type = "checkbox";
    checkbox.checked = task.done;
    checkbox.addEventListener("change", () => toggleTask(task.id));

    const content = document.createElement("div");
    const title = document.createElement("p");
    title.className = "task-title";
    title.textContent = task.title;

    const meta = document.createElement("div");
    meta.className = "meta";
    meta.innerHTML = `
      <span>${task.subject}</span>
      <span>${task.date}${task.time ? ` ${task.time}` : ""}</span>
      <span class="badge ${task.priority}">${getPriorityText(task.priority)}</span>
    `;

    content.append(title, meta);

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete";
    deleteButton.type = "button";
    deleteButton.textContent = "삭제";
    deleteButton.addEventListener("click", () => deleteTask(task.id));

    item.append(checkbox, content, deleteButton);
    taskList.append(item);
  });

  updateSummary();
}

function addTask(event) {
  event.preventDefault();

  const newTask = {
    id: crypto.randomUUID(),
    subject: subjectInput.value.trim(),
    title: taskInput.value.trim(),
    date: dateInput.value,
    time: timeInput.value,
    priority: priorityInput.value,
    done: false
  };

  tasks.push(newTask);
  saveTasks();
  renderTasks();

  taskInput.value = "";
  subjectInput.focus();
}

function toggleTask(id) {
  tasks = tasks.map((task) => {
    if (task.id === id) {
      return { ...task, done: !task.done };
    }

    return task;
  });

  saveTasks();
  renderTasks();
}

function deleteTask(id) {
  tasks = tasks.filter((task) => task.id !== id);
  saveTasks();
  renderTasks();
}

function formatTimer(seconds) {
  const minutes = String(Math.floor(seconds / 60)).padStart(2, "0");
  const remainingSeconds = String(seconds % 60).padStart(2, "0");
  return `${minutes}:${remainingSeconds}`;
}

function updateTimerDisplay() {
  timerDisplay.textContent = formatTimer(timerSeconds);
}

function setTimerFromInput() {
  const minutes = Number(timerMinutes.value) || 25;
  timerSeconds = Math.min(Math.max(minutes, 1), 180) * 60;
  timerMinutes.value = timerSeconds / 60;
  updateTimerDisplay();
}

function stopTimer() {
  clearInterval(timerId);
  timerId = null;
  timerStart.textContent = "시작";
  timerMinutes.disabled = false;
}

function toggleTimer() {
  if (timerId) {
    stopTimer();
    return;
  }

  if (timerSeconds <= 0) {
    setTimerFromInput();
  }

  timerStart.textContent = "일시정지";
  timerMinutes.disabled = true;
  timerId = setInterval(() => {
    timerSeconds -= 1;
    updateTimerDisplay();

    if (timerSeconds <= 0) {
      stopTimer();
    }
  }, 1000);
}

function resetTimer() {
  stopTimer();
  setTimerFromInput();
}

form.addEventListener("submit", addTask);
timerStart.addEventListener("click", toggleTimer);
timerReset.addEventListener("click", resetTimer);
timerMinutes.addEventListener("change", setTimerFromInput);

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    filterButtons.forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    currentFilter = button.dataset.filter;
    renderTasks();
  });
});

updateTimerDisplay();
renderTasks();
