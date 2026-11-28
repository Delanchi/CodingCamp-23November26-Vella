/**
 * Expense & Budget Visualizer
 * js/script.js — single JS file per project constraints.
 *
 * Sections:
 *   1. Constants & State
 *   2. localStorage Helpers
 *   3. Utility / Formatting
 *   4. Total Balance
 *   5. Chart (Chart.js pie)
 *   6. Transaction List (render + delete)
 *   7. Monthly Summary
 *   8. Input Form (validation + submit)
 *   9. Sort Controls
 *  10. Dark / Light Mode
 *  11. Initialisation
 */

'use strict';

/* ═══════════════════════════════════════════
   1. CONSTANTS & STATE
═══════════════════════════════════════════ */
const LS_KEYS = {
  transactions: 'ebv_transactions',
  theme:        'ebv_theme',
  sort:         'ebv_sort',
};

const CATEGORIES = ['Food', 'Transport', 'Fun'];

const CATEGORY_META = {
  Food:      { emoji: '🍔', color: '#f97316' },
  Transport: { emoji: '🚌', color: '#3b82f6' },
  Fun:       { emoji: '🎉', color: '#a855f7' },
};

/** Mutable application state — single source of truth (backed by localStorage). */
const state = {
  transactions: [],   // Array of transaction objects
  sort:         'date-desc',
  theme:        'light',
};

/** Chart.js instance — created once, updated via chart.update(). */
let chartInstance = null;


/* ═══════════════════════════════════════════
   2. LOCALSTORAGE HELPERS
═══════════════════════════════════════════ */

/** Load all persisted data into state. Falls back gracefully on bad data. */
function loadFromStorage() {
  // Transactions
  try {
    const raw = localStorage.getItem(LS_KEYS.transactions);
    state.transactions = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(state.transactions)) state.transactions = [];
  } catch {
    state.transactions = [];
  }

  // Sort preference
  const savedSort = localStorage.getItem(LS_KEYS.sort);
  if (savedSort) state.sort = savedSort;

  // Theme preference
  const savedTheme = localStorage.getItem(LS_KEYS.theme);
  if (savedTheme === 'dark' || savedTheme === 'light') state.theme = savedTheme;
}

/** Persist the transactions array to localStorage. */
function saveTransactions() {
  localStorage.setItem(LS_KEYS.transactions, JSON.stringify(state.transactions));
}

/** Persist the active sort key. */
function saveSort() {
  localStorage.setItem(LS_KEYS.sort, state.sort);
}

/** Persist the active theme. */
function saveTheme() {
  localStorage.setItem(LS_KEYS.theme, state.theme);
}


/* ═══════════════════════════════════════════
   3. UTILITY / FORMATTING
═══════════════════════════════════════════ */

/** Format a number as Indonesian Rupiah. */
function formatIDR(amount) {
  return new Intl.NumberFormat('id-ID', {
    style:    'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

/** Format an ISO date string to a human-readable locale string. */
function formatDate(isoString) {
  return new Date(isoString).toLocaleDateString('id-ID', {
    day:   '2-digit',
    month: 'short',
    year:  'numeric',
  });
}

/** Return "YYYY-MM" key for a transaction (used for monthly grouping). */
function monthKey(isoString) {
  const d = new Date(isoString);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

/** Format a "YYYY-MM" key to a readable label like "Januari 2025". */
function monthLabel(key) {
  const [year, month] = key.split('-');
  const d = new Date(Number(year), Number(month) - 1, 1);
  return d.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
}

/** Generate a simple unique ID. */
function generateId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

/**
 * Escape a string so it is safe to inject as text content.
 * We always use textContent / createTextNode for user data,
 * but this helper exists as an extra guard.
 */
function escapeText(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/**
 * Return a copy of transactions sorted by the given key.
 * Does NOT mutate state.transactions.
 */
function getSortedTransactions() {
  const copy = [...state.transactions];
  switch (state.sort) {
    case 'amount-desc':
      return copy.sort((a, b) => b.amount - a.amount);
    case 'amount-asc':
      return copy.sort((a, b) => a.amount - b.amount);
    case 'category-asc':
      return copy.sort((a, b) => a.category.localeCompare(b.category));
    case 'category-desc':
      return copy.sort((a, b) => b.category.localeCompare(a.category));
    case 'date-desc':
    default:
      return copy.sort((a, b) => new Date(b.date) - new Date(a.date));
  }
}


/* ═══════════════════════════════════════════
   4. TOTAL BALANCE
═══════════════════════════════════════════ */

function renderBalance() {
  const total = state.transactions.reduce((sum, tx) => sum + tx.amount, 0);
  document.getElementById('total-balance').textContent = formatIDR(total);
}


/* ═══════════════════════════════════════════
   5. CHART (Chart.js pie)
═══════════════════════════════════════════ */

/** Aggregate total amount per category from state.transactions. */
function getCategoryTotals() {
  const totals = { Food: 0, Transport: 0, Fun: 0 };
  state.transactions.forEach(tx => {
    if (totals[tx.category] !== undefined) totals[tx.category] += tx.amount;
  });
  return totals;
}

function renderChart() {
  const totals = getCategoryTotals();
  const hasData = Object.values(totals).some(v => v > 0);

  const canvas   = document.getElementById('expense-chart');
  const emptyMsg = document.getElementById('chart-empty');

  if (!hasData) {
    // Show empty state; hide canvas
    canvas.classList.add('hidden');
    emptyMsg.classList.remove('hidden');

    if (chartInstance) {
      chartInstance.destroy();
      chartInstance = null;
    }
    return;
  }

  // Show canvas; hide empty state
  canvas.classList.remove('hidden');
  emptyMsg.classList.add('hidden');

  // Filter to categories that have spending
  const labels = [];
  const data   = [];
  const colors = [];

  CATEGORIES.forEach(cat => {
    if (totals[cat] > 0) {
      labels.push(`${CATEGORY_META[cat].emoji} ${cat}`);
      data.push(totals[cat]);
      colors.push(CATEGORY_META[cat].color);
    }
  });

  if (chartInstance) {
    // Update existing instance — do NOT recreate
    chartInstance.data.labels          = labels;
    chartInstance.data.datasets[0].data            = data;
    chartInstance.data.datasets[0].backgroundColor = colors;
    chartInstance.update();
    return;
  }

  // First-time creation
  const isDark = state.theme === 'dark';
  const legendColor = isDark ? '#94a3b8' : '#475569';

  chartInstance = new Chart(canvas, {
    type: 'pie',
    data: {
      labels,
      datasets: [{
        data,
        backgroundColor: colors,
        borderColor:      isDark ? '#1e293b' : '#ffffff',
        borderWidth:      3,
        hoverOffset:      8,
      }],
    },
    options: {
      responsive:         true,
      maintainAspectRatio: true,
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            color:     legendColor,
            font:      { size: 13, weight: '600' },
            padding:   16,
            boxWidth:  14,
            boxHeight: 14,
          },
        },
        tooltip: {
          callbacks: {
            label(context) {
              const value = context.parsed;
              const total = context.dataset.data.reduce((a, b) => a + b, 0);
              const pct   = ((value / total) * 100).toFixed(1);
              return ` ${formatIDR(value)} (${pct}%)`;
            },
          },
        },
      },
    },
  });
}

/** Update chart legend colours when the theme changes. */
function updateChartTheme() {
  if (!chartInstance) return;
  const isDark = state.theme === 'dark';
  const legendColor = isDark ? '#94a3b8' : '#475569';
  const borderColor = isDark ? '#1e293b' : '#ffffff';

  chartInstance.options.plugins.legend.labels.color    = legendColor;
  chartInstance.data.datasets[0].borderColor           = borderColor;
  chartInstance.update();
}


/* ═══════════════════════════════════════════
   6. TRANSACTION LIST
═══════════════════════════════════════════ */

function renderTransactionList() {
  const list     = document.getElementById('transaction-list');
  const emptyMsg = document.getElementById('list-empty');
  const sorted   = getSortedTransactions();

  // Clear existing items (safe — no user data via innerHTML here)
  list.innerHTML = '';

  if (sorted.length === 0) {
    emptyMsg.classList.remove('hidden');
    return;
  }

  emptyMsg.classList.add('hidden');

  sorted.forEach(tx => {
    const li = createTransactionElement(tx);
    list.appendChild(li);
  });
}

/** Build a single <li> for a transaction using DOM APIs (no innerHTML for user data). */
function createTransactionElement(tx) {
  const li = document.createElement('li');
  li.className = 'transaction-item';
  li.dataset.id = tx.id;

  // ── Info column ──
  const info = document.createElement('div');
  info.className = 'tx-info';

  const name = document.createElement('span');
  name.className = 'tx-name';
  name.textContent = tx.name;             // textContent — safe

  const meta = document.createElement('div');
  meta.className = 'tx-meta';

  const dateBadge = document.createElement('span');
  dateBadge.className = 'tx-date';
  dateBadge.textContent = formatDate(tx.date);

  const catBadge = document.createElement('span');
  catBadge.className = `tx-category tx-category--${tx.category.toLowerCase()}`;
  catBadge.textContent = `${CATEGORY_META[tx.category].emoji} ${tx.category}`;

  meta.appendChild(dateBadge);
  meta.appendChild(catBadge);
  info.appendChild(name);
  info.appendChild(meta);

  // ── Amount ──
  const amount = document.createElement('span');
  amount.className = 'tx-amount';
  amount.textContent = formatIDR(tx.amount);

  // ── Delete button ──
  const delBtn = document.createElement('button');
  delBtn.className = 'btn-delete';
  delBtn.setAttribute('aria-label', `Delete ${tx.name}`);
  delBtn.setAttribute('title', 'Delete transaction');
  delBtn.textContent = '✕';
  delBtn.addEventListener('click', () => deleteTransaction(tx.id));

  li.appendChild(info);
  li.appendChild(amount);
  li.appendChild(delBtn);

  return li;
}

function deleteTransaction(id) {
  state.transactions = state.transactions.filter(tx => tx.id !== id);
  saveTransactions();
  renderAll();
}


/* ═══════════════════════════════════════════
   7. MONTHLY SUMMARY
═══════════════════════════════════════════ */

/**
 * Group transactions by YYYY-MM and return a sorted Map
 * (most recent month first).
 */
function getMonthlyGroups() {
  const map = new Map();

  state.transactions.forEach(tx => {
    const key = monthKey(tx.date);
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(tx);
  });

  // Sort months descending
  return new Map([...map.entries()].sort((a, b) => b[0].localeCompare(a[0])));
}

/** Populate the month <select> with available months. */
function populateMonthSelector() {
  const select = document.getElementById('month-select');
  const currentVal = select.value;

  // Keep the "All Months" option, remove the rest
  while (select.options.length > 1) select.remove(1);

  const groups = getMonthlyGroups();
  groups.forEach((_, key) => {
    const opt = document.createElement('option');
    opt.value = key;
    opt.textContent = monthLabel(key);
    select.appendChild(opt);
  });

  // Restore selection if still valid
  if (currentVal && [...groups.keys()].includes(currentVal)) {
    select.value = currentVal;
  } else {
    select.value = '';
  }
}

function renderMonthlySummary() {
  populateMonthSelector();

  const container = document.getElementById('monthly-summary-content');
  const emptyMsg  = document.getElementById('monthly-empty');
  const groups    = getMonthlyGroups();
  const selected  = document.getElementById('month-select').value;

  container.innerHTML = '';   // safe — no user data inserted via innerHTML

  if (groups.size === 0) {
    emptyMsg.classList.remove('hidden');
    return;
  }

  emptyMsg.classList.add('hidden');

  if (selected) {
    // ── Single-month detail view ──
    const txns = groups.get(selected) || [];
    renderMonthDetail(container, selected, txns);
  } else {
    // ── All-months grid ──
    renderAllMonthsGrid(container, groups);
  }
}

function renderAllMonthsGrid(container, groups) {
  const grid = document.createElement('div');
  grid.className = 'monthly-grid';

  groups.forEach((txns, key) => {
    const total = txns.reduce((s, tx) => s + tx.amount, 0);
    const card  = document.createElement('div');
    card.className = 'monthly-card';

    const monthEl = document.createElement('p');
    monthEl.className = 'monthly-card__month';
    monthEl.textContent = monthLabel(key);

    const totalEl = document.createElement('p');
    totalEl.className = 'monthly-card__total';
    totalEl.textContent = formatIDR(total);

    const countEl = document.createElement('p');
    countEl.className = 'monthly-card__count';
    countEl.textContent = `${txns.length} transaction${txns.length !== 1 ? 's' : ''}`;

    card.appendChild(monthEl);
    card.appendChild(totalEl);
    card.appendChild(countEl);
    grid.appendChild(card);
  });

  container.appendChild(grid);
}

function renderMonthDetail(container, key, txns) {
  const total = txns.reduce((s, tx) => s + tx.amount, 0);

  // Category breakdown
  const catTotals = { Food: 0, Transport: 0, Fun: 0 };
  txns.forEach(tx => { catTotals[tx.category] += tx.amount; });

  const detail = document.createElement('div');
  detail.className = 'monthly-detail';

  // Header row
  const header = document.createElement('div');
  header.className = 'monthly-detail__header';

  const titleEl = document.createElement('span');
  titleEl.className = 'monthly-detail__title';
  titleEl.textContent = monthLabel(key);

  const totalEl = document.createElement('span');
  totalEl.className = 'monthly-detail__total';
  totalEl.textContent = formatIDR(total);

  header.appendChild(titleEl);
  header.appendChild(totalEl);

  // Category pills
  const pills = document.createElement('div');
  pills.className = 'monthly-breakdown';

  CATEGORIES.forEach(cat => {
    if (catTotals[cat] === 0) return;
    const pill = document.createElement('div');
    pill.className = 'breakdown-pill';

    const dot = document.createElement('span');
    dot.className = `breakdown-pill__dot breakdown-pill__dot--${cat.toLowerCase()}`;

    const label = document.createElement('span');
    label.textContent = `${cat}: ${formatIDR(catTotals[cat])}`;

    pill.appendChild(dot);
    pill.appendChild(label);
    pills.appendChild(pill);
  });

  detail.appendChild(header);
  detail.appendChild(pills);
  container.appendChild(detail);
}


/* ═══════════════════════════════════════════
   8. INPUT FORM
═══════════════════════════════════════════ */

/** Show or clear an error message on a field. */
function setFieldError(inputId, errorId, message) {
  const input = document.getElementById(inputId);
  const error = document.getElementById(errorId);
  if (message) {
    input.classList.add('is-invalid');
    error.textContent = message;
  } else {
    input.classList.remove('is-invalid');
    error.textContent = '';
  }
}

/** Validate the form and return { valid: Boolean, data: Object|null }. */
function validateForm() {
  const name     = document.getElementById('item-name').value.trim();
  const amountRaw = document.getElementById('amount').value.trim();
  const category = document.getElementById('category').value;
  let valid = true;

  // Item name
  if (!name) {
    setFieldError('item-name', 'error-name', 'Item name is required.');
    valid = false;
  } else {
    setFieldError('item-name', 'error-name', '');
  }

  // Amount
  const amount = parseFloat(amountRaw);
  if (!amountRaw) {
    setFieldError('amount', 'error-amount', 'Amount is required.');
    valid = false;
  } else if (isNaN(amount) || !isFinite(amount)) {
    setFieldError('amount', 'error-amount', 'Amount must be a valid number.');
    valid = false;
  } else if (amount <= 0) {
    setFieldError('amount', 'error-amount', 'Amount must be greater than zero.');
    valid = false;
  } else {
    setFieldError('amount', 'error-amount', '');
  }

  // Category
  if (!category) {
    setFieldError('category', 'error-category', 'Please select a category.');
    valid = false;
  } else {
    setFieldError('category', 'error-category', '');
  }

  if (!valid) return { valid: false, data: null };

  return {
    valid: true,
    data: { name, amount, category },
  };
}

function handleFormSubmit(e) {
  e.preventDefault();
  const { valid, data } = validateForm();
  if (!valid) return;

  const transaction = {
    id:       generateId(),
    name:     data.name,
    amount:   data.amount,
    category: data.category,
    date:     new Date().toISOString(),
  };

  state.transactions.unshift(transaction);   // newest first in storage
  saveTransactions();
  renderAll();

  // Reset form
  document.getElementById('transaction-form').reset();
}

function initForm() {
  document.getElementById('transaction-form')
    .addEventListener('submit', handleFormSubmit);

  // Clear validation styling on user input
  ['item-name', 'amount', 'category'].forEach(id => {
    const field = document.getElementById(id);
    const errorMap = { 'item-name': 'error-name', 'amount': 'error-amount', 'category': 'error-category' };
    field.addEventListener('input', () => setFieldError(id, errorMap[id], ''));
    field.addEventListener('change', () => setFieldError(id, errorMap[id], ''));
  });
}


/* ═══════════════════════════════════════════
   9. SORT CONTROLS
═══════════════════════════════════════════ */

function initSortControls() {
  const buttons = document.querySelectorAll('.btn--sort');

  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      const sortKey = btn.dataset.sort;
      state.sort = sortKey;
      saveSort();

      // Update aria-pressed on all sort buttons
      buttons.forEach(b => b.setAttribute('aria-pressed', String(b === btn)));

      renderTransactionList();   // only re-render list; balance/chart unchanged
    });
  });

  // Set initial pressed state from persisted sort
  buttons.forEach(btn => {
    btn.setAttribute('aria-pressed', String(btn.dataset.sort === state.sort));
  });
}

function initMonthSelector() {
  document.getElementById('month-select')
    .addEventListener('change', renderMonthlySummary);
}


/* ═══════════════════════════════════════════
   10. DARK / LIGHT MODE
═══════════════════════════════════════════ */

function applyTheme(theme, save = false) {
  state.theme = theme;
  document.body.classList.toggle('dark',  theme === 'dark');
  document.body.classList.toggle('light', theme === 'light');

  const icon  = document.querySelector('#theme-toggle .theme-icon');
  const label = document.querySelector('#theme-toggle .theme-label');

  if (theme === 'dark') {
    icon.textContent  = '☀️';
    label.textContent = 'Light Mode';
  } else {
    icon.textContent  = '🌙';
    label.textContent = 'Dark Mode';
  }

  updateChartTheme();
  if (save) saveTheme();
}

function initThemeToggle() {
  document.getElementById('theme-toggle')
    .addEventListener('click', () => {
      const next = state.theme === 'light' ? 'dark' : 'light';
      applyTheme(next, true);
    });
}


/* ═══════════════════════════════════════════
   RENDER ALL — single entry point for full re-render
═══════════════════════════════════════════ */
function renderAll() {
  renderBalance();
  renderChart();
  renderTransactionList();
  renderMonthlySummary();
}


/* ═══════════════════════════════════════════
   11. INITIALISATION
═══════════════════════════════════════════ */
function init() {
  loadFromStorage();
  applyTheme(state.theme, false);   // apply before first paint — no flash

  initForm();
  initSortControls();
  initMonthSelector();
  initThemeToggle();

  renderAll();
}

// Boot the app when the DOM is ready
document.addEventListener('DOMContentLoaded', init);
