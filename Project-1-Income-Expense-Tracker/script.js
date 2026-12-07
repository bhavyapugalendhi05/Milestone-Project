'use strict';

const STORAGE_KEY = 'moneymate-transactions-v1';
const THEME_KEY = 'moneymate-theme-v1';

const form = document.getElementById('transactionForm');
const descriptionInput = document.getElementById('description');
const amountInput = document.getElementById('amount');
const typeInput = document.getElementById('type');
const categoryInput = document.getElementById('category');
const dateInput = document.getElementById('date');
const submitBtn = document.getElementById('submitBtn');
const cancelEditBtn = document.getElementById('cancelEditBtn');
const formMessage = document.getElementById('formMessage');
const transactionList = document.getElementById('transactionList');
const emptyState = document.getElementById('emptyState');
const typeFilter = document.getElementById('typeFilter');
const categoryFilter = document.getElementById('categoryFilter');

let transactions = loadTransactions();
let editingId = null;

function getLocalDateString() {
  const now = new Date();
  const localDate = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return localDate.toISOString().slice(0, 10);
}

function loadTransactions() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    if (!Array.isArray(saved)) return [];
    return saved.filter((item) =>
      item &&
      typeof item.id === 'string' &&
      typeof item.description === 'string' &&
      Number.isFinite(Number(item.amount)) &&
      Number(item.amount) > 0 &&
      ['income', 'expense'].includes(item.type) &&
      typeof item.category === 'string' &&
      typeof item.date === 'string'
    ).map((item) => ({ ...item, amount: Number(item.amount) }));
  } catch (error) {
    console.error('Could not load saved transactions:', error);
    return [];
  }
}

function saveTransactions() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
  } catch (error) {
    console.error('Could not save transactions:', error);
    formMessage.textContent = 'Unable to save data in this browser. Check storage settings.';
  }
}

function formatCurrency(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2
  }).format(value);
}

function formatDate(dateString) {
  const date = new Date(`${dateString}T00:00:00`);
  if (Number.isNaN(date.getTime())) return dateString;
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric'
  }).format(date);
}

function updateSummary() {
  const totalIncome = transactions
    .filter(({ type }) => type === 'income')
    .reduce((sum, transaction) => sum + transaction.amount, 0);

  const totalExpenses = transactions
    .filter(({ type }) => type === 'expense')
    .reduce((sum, transaction) => sum + transaction.amount, 0);

  document.getElementById('incomeAmount').textContent = formatCurrency(totalIncome);
  document.getElementById('expenseAmount').textContent = formatCurrency(totalExpenses);
  document.getElementById('balanceAmount').textContent = formatCurrency(totalIncome - totalExpenses);
}

function createTransactionElement(transaction) {
  const item = document.createElement('article');
  item.className = 'transaction-item';

  const symbol = document.createElement('div');
  symbol.className = `transaction-symbol ${transaction.type}`;
  symbol.setAttribute('aria-hidden', 'true');
  symbol.textContent = transaction.type === 'income' ? '↙' : '↗';

  const info = document.createElement('div');
  info.className = 'transaction-info';

  const title = document.createElement('h3');
  title.textContent = transaction.description;

  const meta = document.createElement('p');
  meta.className = 'transaction-meta';
  meta.textContent = `${transaction.category} · ${formatDate(transaction.date)}`;

  info.append(title, meta);

  const right = document.createElement('div');
  right.className = 'transaction-right';

  const amount = document.createElement('p');
  amount.className = `transaction-amount ${transaction.type}`;
  amount.textContent = `${transaction.type === 'income' ? '+' : '−'}${formatCurrency(transaction.amount)}`;

  const actions = document.createElement('div');
  actions.className = 'item-actions';

  const editButton = document.createElement('button');
  editButton.className = 'small-action';
  editButton.type = 'button';
  editButton.textContent = 'Edit';
  editButton.setAttribute('aria-label', `Edit ${transaction.description}`);
  editButton.addEventListener('click', () => startEditing(transaction.id));

  const deleteButton = document.createElement('button');
  deleteButton.className = 'small-action delete';
  deleteButton.type = 'button';
  deleteButton.textContent = 'Delete';
  deleteButton.setAttribute('aria-label', `Delete ${transaction.description}`);
  deleteButton.addEventListener('click', () => deleteTransaction(transaction.id));

  actions.append(editButton, deleteButton);
  right.append(amount, actions);
  item.append(symbol, info, right);
  return item;
}

function renderTransactions() {
  const selectedType = typeFilter.value;
  const selectedCategory = categoryFilter.value;

  const filteredTransactions = transactions
    .filter((transaction) => selectedType === 'all' || transaction.type === selectedType)
    .filter((transaction) => selectedCategory === 'all' || transaction.category === selectedCategory)
    .sort((a, b) => b.date.localeCompare(a.date));

  transactionList.replaceChildren();

  if (filteredTransactions.length === 0) {
    const message = emptyState.cloneNode(true);
    message.id = 'emptyStateMessage';
    if (transactions.length === 0) {
      message.querySelector('h3').textContent = 'No transactions yet';
      message.querySelector('p').textContent = 'Add your first income or expense using the form.';
    } else {
      message.querySelector('h3').textContent = 'No matching transactions';
      message.querySelector('p').textContent = 'Try changing the filters above.';
    }
    transactionList.append(message);
  } else {
    filteredTransactions.forEach((transaction) => {
      transactionList.append(createTransactionElement(transaction));
    });
  }

  document.getElementById('transactionCount').textContent =
    `${transactions.length} ${transactions.length === 1 ? 'record' : 'records'}`;
}

function renderCategorySummary() {
  const container = document.getElementById('categorySummary');
  const expenses = transactions.filter(({ type }) => type === 'expense');
  const totals = expenses.reduce((result, transaction) => {
    result[transaction.category] = (result[transaction.category] || 0) + transaction.amount;
    return result;
  }, {});

  const entries = Object.entries(totals).sort((a, b) => b[1] - a[1]);
  container.replaceChildren();

  if (entries.length === 0) {
    const message = document.createElement('p');
    message.className = 'muted';
    message.textContent = 'Your category summary will appear after you add expenses.';
    container.append(message);
    return;
  }

  const total = expenses.reduce((sum, transaction) => sum + transaction.amount, 0);
  entries.forEach(([category, amount]) => {
    const row = document.createElement('div');
    row.className = 'category-row';

    const top = document.createElement('div');
    top.className = 'category-row-top';

    const name = document.createElement('strong');
    name.textContent = category;

    const value = document.createElement('span');
    value.textContent = formatCurrency(amount);
    top.append(name, value);

    const track = document.createElement('div');
    track.className = 'progress-track';

    const fill = document.createElement('div');
    fill.className = 'progress-fill';
    fill.style.width = `${(amount / total) * 100}%`;
    track.append(fill);

    row.append(top, track);
    container.append(row);
  });
}

function renderApp() {
  updateSummary();
  renderTransactions();
  renderCategorySummary();
}

function clearErrors() {
  ['descriptionError', 'amountError', 'dateError'].forEach((id) => {
    document.getElementById(id).textContent = '';
  });
  formMessage.textContent = '';
}

function validateForm() {
  clearErrors();
  let isValid = true;
  const description = descriptionInput.value.trim();
  const amount = Number(amountInput.value);
  const date = dateInput.value;

  if (!description) {
    document.getElementById('descriptionError').textContent = 'Please enter a description.';
    isValid = false;
  }
  if (!amountInput.value.trim() || !Number.isFinite(amount) || amount <= 0) {
    document.getElementById('amountError').textContent = 'Enter an amount greater than zero.';
    isValid = false;
  }
  if (!date) {
    document.getElementById('dateError').textContent = 'Please select a date.';
    isValid = false;
  } else if (date > getLocalDateString()) {
    document.getElementById('dateError').textContent = 'Date cannot be in the future.';
    isValid = false;
  }
  return isValid;
}

function resetForm() {
  form.reset();
  dateInput.value = getLocalDateString();
  editingId = null;
  submitBtn.textContent = '+ Add Transaction';
  cancelEditBtn.classList.add('hidden');
  document.getElementById('formTitle').textContent = 'New Transaction';
  clearErrors(); 
}

function handleFormSubmit(event) {
  event.preventDefault();
  if (!validateForm()) return;

  const transactionData = {
    description: descriptionInput.value.trim(),
    amount: Number(amountInput.value),
    type: typeInput.value,
    category: categoryInput.value,
    date: dateInput.value
  };

  const successMessage = editingId ? 'Transaction updated successfully.' : 'Transaction added successfully.';

  if (editingId) {
    transactions = transactions.map((transaction) =>
      transaction.id === editingId ? { ...transaction, ...transactionData } : transaction
    );
  } else {
    transactions.push({
      id: (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`),
      ...transactionData
    });
  }

  saveTransactions();
  renderApp();
  resetForm();
  formMessage.textContent = successMessage;
}

function startEditing(id) {
  const transaction = transactions.find((item) => item.id === id);
  if (!transaction) return;

  editingId = id;
  descriptionInput.value = transaction.description;
  amountInput.value = transaction.amount;
  typeInput.value = transaction.type;
  categoryInput.value = transaction.category;
  dateInput.value = transaction.date;
  submitBtn.textContent = 'Save Changes';
  cancelEditBtn.classList.remove('hidden');
  clearErrors();
  document.getElementById('formTitle').textContent = 'Edit Transaction';
  form.scrollIntoView({ behavior: 'smooth', block: 'start' });
  descriptionInput.focus();
}

function deleteTransaction(id) {
  const transaction = transactions.find((item) => item.id === id);
  if (!transaction) return;

  const confirmed = window.confirm(`Delete "${transaction.description}"?`);
  if (!confirmed) return;

  transactions = transactions.filter((item) => item.id !== id);
  if (editingId === id) resetForm();
  saveTransactions();
  renderApp();
}

function exportCSV() {
  if (transactions.length === 0) {
    window.alert('There are no transactions to export yet.');
    return;
  }

  const headers = ['Description', 'Amount', 'Type', 'Category', 'Date'];
  const rows = transactions.map(({ description, amount, type, category, date }) =>
    [description, amount.toFixed(2), type, category, date]
  );
  const escapeCSV = (value) => `"${String(value).replace(/"/g, '""')}"`;
  const csv = [headers, ...rows].map((row) => row.map(escapeCSV).join(',')).join('\n');
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'income-expense-transactions.csv';
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function applyTheme(theme) {
  document.body.classList.toggle('dark', theme === 'dark');
  const button = document.getElementById('themeToggle');
  button.textContent = theme === 'dark' ? '☀️' : '🌙';
  button.setAttribute('aria-label', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
}

function toggleTheme() {
  const nextTheme = document.body.classList.contains('dark') ? 'light' : 'dark';
  localStorage.setItem(THEME_KEY, nextTheme);
  applyTheme(nextTheme);
}

document.getElementById('todayDate').textContent = new Intl.DateTimeFormat('en-IN', {
  weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
}).format(new Date());

dateInput.value = getLocalDateString();
applyTheme(localStorage.getItem(THEME_KEY) || 'light');

form.addEventListener('submit', handleFormSubmit);
cancelEditBtn.addEventListener('click', () => {
  resetForm();
  document.getElementById('formTitle').textContent = 'New Transaction';
});
typeFilter.addEventListener('change', renderTransactions);
categoryFilter.addEventListener('change', renderTransactions);
document.getElementById('exportBtn').addEventListener('click', exportCSV);
document.getElementById('themeToggle').addEventListener('click', toggleTheme);

renderApp();
