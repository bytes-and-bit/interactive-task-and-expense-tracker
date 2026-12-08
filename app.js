const STORAGE_KEYS = {
  tasks: 'tracker_tasks_v1',
  expenses: 'tracker_expenses_v1',
};

const state = {
  tasks: loadFromStorage(STORAGE_KEYS.tasks, []),
  expenses: loadFromStorage(STORAGE_KEYS.expenses, []),
  filter: 'all',
};

const elements = {
  taskForm: document.getElementById('taskForm'),
  taskInput: document.getElementById('taskInput'),
  taskList: document.getElementById('taskList'),
  filterButtons: document.querySelectorAll('.filter-btn'),
  openTaskCount: document.getElementById('openTaskCount'),
  doneTaskCount: document.getElementById('doneTaskCount'),
  expenseForm: document.getElementById('expenseForm'),
  expenseTitle: document.getElementById('expenseTitle'),
  expenseAmount: document.getElementById('expenseAmount'),
  expenseCategory: document.getElementById('expenseCategory'),
  expenseList: document.getElementById('expenseList'),
  totalExpense: document.getElementById('totalExpense'),
  clearExpensesBtn: document.getElementById('clearExpensesBtn'),
};

function loadFromStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function saveToStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in restricted browsing modes
  }
}

function createId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function formatCurrency(amount) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
}

function renderTasks() {
  elements.taskList.textContent = '';

  const filteredTasks = state.tasks.filter((task) => {
    if (state.filter === 'active') return !task.completed;
    if (state.filter === 'completed') return task.completed;
    return true;
  });

  if (filteredTasks.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'empty-state';
    empty.textContent = 'No tasks match this view yet.';
    elements.taskList.appendChild(empty);
  } else {
    filteredTasks.forEach((task) => {
      const li = document.createElement('li');
      li.className = task.completed ? 'item-row task-row completed' : 'item-row task-row';
      li.dataset.id = task.id;

      const main = document.createElement('div');
      main.className = 'task-main';

      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.className = 'task-checkbox';
      checkbox.checked = task.completed;
      checkbox.setAttribute('aria-label', `Mark "${task.title}" as completed`);

      const span = document.createElement('span');
      span.className = 'task-text';
      span.textContent = task.title;

      main.append(checkbox, span);

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'delete-btn';
      delBtn.dataset.action = 'delete-task';
      delBtn.setAttribute('aria-label', `Delete task "${task.title}"`);
      delBtn.textContent = '✕';

      li.append(main, delBtn);
      elements.taskList.appendChild(li);
    });
  }

  const completedCount = state.tasks.filter((t) => t.completed).length;
  const openCount = state.tasks.length - completedCount;

  elements.openTaskCount.textContent = String(openCount);
  elements.doneTaskCount.textContent = String(completedCount);
}

function renderExpenses() {
  elements.expenseList.textContent = '';

  if (state.expenses.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'empty-state';
    empty.textContent = 'No expenses logged yet.';
    elements.expenseList.appendChild(empty);
  } else {
    state.expenses.forEach((expense) => {
      const li = document.createElement('li');
      li.className = 'item-row';
      li.dataset.id = expense.id;

      const meta = document.createElement('div');
      meta.className = 'expense-meta';

      const left = document.createElement('span');
      left.className = 'task-text';
      left.textContent = expense.title;

      const right = document.createElement('span');
      right.style.display = 'flex';
      right.style.alignItems = 'center';
      right.style.gap = '0.6rem';

      const badge = document.createElement('span');
      badge.className = 'badge';
      badge.textContent = expense.category;

      const amount = document.createElement('span');
      amount.className = 'amount';
      amount.textContent = formatCurrency(expense.amount);

      right.append(badge, amount);
      meta.append(left, right);

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'delete-btn';
      delBtn.dataset.action = 'delete-expense';
      delBtn.setAttribute('aria-label', `Delete expense "${expense.title}"`);
      delBtn.textContent = '✕';

      li.append(meta, delBtn);
      elements.expenseList.appendChild(li);
    });
  }

  const total = state.expenses.reduce((sum, item) => sum + item.amount, 0);
  elements.totalExpense.textContent = formatCurrency(total);
}

elements.taskForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const cleanTitle = elements.taskInput.value.trim();
  if (!cleanTitle) return;

  state.tasks.unshift({
    id: createId(),
    title: cleanTitle,
    completed: false,
  });

  saveToStorage(STORAGE_KEYS.tasks, state.tasks);
  elements.taskInput.value = '';
  elements.taskInput.focus();
  renderTasks();
});

elements.taskList.addEventListener('change', (event) => {
  if (!event.target.classList.contains('task-checkbox')) return;
  const row = event.target.closest('.task-row');
  if (!row) return;

  const targetTask = state.tasks.find((t) => t.id === row.dataset.id);
  if (!targetTask) return;

  targetTask.completed = event.target.checked;
  saveToStorage(STORAGE_KEYS.tasks, state.tasks);
  renderTasks();
});

elements.taskList.addEventListener('click', (event) => {
  const btn = event.target.closest('[data-action="delete-task"]');
  if (!btn) return;
  const row = btn.closest('.task-row');
  if (!row) return;

  state.tasks = state.tasks.filter((t) => t.id !== row.dataset.id);
  saveToStorage(STORAGE_KEYS.tasks, state.tasks);
  renderTasks();
});

elements.filterButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    state.filter = btn.dataset.filter;
    elements.filterButtons.forEach((b) => b.classList.toggle('active', b === btn));
    renderTasks();
  });
});

elements.expenseForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const cleanTitle = elements.expenseTitle.value.trim();
  const numericAmount = Number.parseFloat(elements.expenseAmount.value);

  if (!cleanTitle || !Number.isFinite(numericAmount) || numericAmount <= 0) return;

  state.expenses.unshift({
    id: createId(),
    title: cleanTitle,
    amount: Math.round(numericAmount * 100) / 100,
    category: elements.expenseCategory.value,
  });

  saveToStorage(STORAGE_KEYS.expenses, state.expenses);
  elements.expenseTitle.value = '';
  elements.expenseAmount.value = '';
  elements.expenseTitle.focus();
  renderExpenses();
});

elements.expenseList.addEventListener('click', (event) => {
  const btn = event.target.closest('[data-action="delete-expense"]');
  if (!btn) return;
  const row = btn.closest('.item-row');
  if (!row) return;

  state.expenses = state.expenses.filter((e) => e.id !== row.dataset.id);
  saveToStorage(STORAGE_KEYS.expenses, state.expenses);
  renderExpenses();
});

elements.clearExpensesBtn.addEventListener('click', () => {
  if (state.expenses.length === 0) return;
  state.expenses = [];
  saveToStorage(STORAGE_KEYS.expenses, state.expenses);
  renderExpenses();
});

renderTasks();
renderExpenses();
