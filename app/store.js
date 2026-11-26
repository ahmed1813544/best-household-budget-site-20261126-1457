// The household's budget state: seeded from data.js, kept in memory, and saved
// to localStorage so edits (new transactions, paid bills, goal top-ups, budget
// changes) survive a page change. Nothing leaves the browser.

import { CATEGORIES, TRANSACTIONS, INCOME, BILLS, GOALS, PLAN_SPLIT, MONTHS } from "./data.js";

const STORAGE_KEY = "hearthledger-v1";

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function seedState() {
  return {
    month: "2026-11",
    categories: clone(CATEGORIES),
    income: clone(INCOME),
    transactions: clone(TRANSACTIONS),
    bills: clone(BILLS),
    paidBills: {
      "2026-10": ["bill-rent", "bill-electric", "bill-piano", "bill-internet", "bill-water", "bill-car", "bill-phone", "bill-gym", "bill-stream"],
      // November, checked on the 26th: everything due so far is paid except the
      // gym (due the 25th, paid by hand, not done yet); streaming falls on the 28th.
      "2026-11": ["bill-rent", "bill-electric", "bill-piano", "bill-internet", "bill-water", "bill-car", "bill-phone"],
    },
    goals: clone(GOALS),
    planSplit: clone(PLAN_SPLIT),
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return seedState();
    const saved = JSON.parse(raw);
    const fresh = seedState();
    // Merge saved edits over the seed so new seed content still appears.
    return {
      month: saved.month || fresh.month,
      categories: saved.categories || fresh.categories,
      income: saved.income || fresh.income,
      transactions: saved.transactions || fresh.transactions,
      bills: saved.bills || fresh.bills,
      paidBills: saved.paidBills || fresh.paidBills,
      goals: saved.goals || fresh.goals,
      planSplit: saved.planSplit || fresh.planSplit,
    };
  } catch {
    return seedState();
  }
}

export const state = loadState();

export function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Private mode or full storage: the site still works for this visit.
  }
}

export function monthIndex() {
  return MONTHS.findIndex((m) => m.id === state.month);
}

export function setMonth(monthId) {
  if (MONTHS.some((m) => m.id === monthId)) {
    state.month = monthId;
    save();
  }
}

export function stepMonth(direction) {
  const i = monthIndex() + direction;
  if (i >= 0 && i < MONTHS.length) setMonth(MONTHS[i].id);
}

export function categoryById(id) {
  return state.categories.find((c) => c.id === id) || { id, name: "Other", color: "#9a8c6b", budget: 0 };
}

export function monthIncome(monthId) {
  return (state.income[monthId] || []).reduce((sum, row) => sum + row.amount, 0);
}

export function monthTransactions(monthId) {
  return (state.transactions[monthId] || []).slice().sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function monthSpent(monthId) {
  return (state.transactions[monthId] || []).reduce((sum, tx) => sum + tx.amount, 0);
}

export function spentByCategory(monthId) {
  const totals = {};
  for (const tx of state.transactions[monthId] || []) {
    totals[tx.category] = (totals[tx.category] || 0) + tx.amount;
  }
  return totals;
}

export function totalBudget() {
  return state.categories.reduce((sum, c) => sum + c.budget, 0);
}

export function monthSaved(monthId) {
  return monthIncome(monthId) - monthSpent(monthId);
}

export function addTransaction(tx) {
  const monthId = tx.date.slice(0, 7);
  if (!state.transactions[monthId]) state.transactions[monthId] = [];
  if (!state.income[monthId]) state.income[monthId] = [];
  const id = "tx-user-" + Date.now().toString(36);
  state.transactions[monthId].push({ id, ...tx });
  save();
  return id;
}

export function deleteTransaction(monthId, id) {
  state.transactions[monthId] = (state.transactions[monthId] || []).filter((tx) => tx.id !== id);
  save();
}

export function setCategoryBudget(categoryId, budget) {
  const cat = state.categories.find((c) => c.id === categoryId);
  if (cat) {
    cat.budget = Math.max(0, Math.round(budget));
    save();
  }
}

export function markBillPaid(billId, monthId) {
  if (!state.paidBills[monthId]) state.paidBills[monthId] = [];
  if (!state.paidBills[monthId].includes(billId)) {
    state.paidBills[monthId].push(billId);
    save();
  }
}

export function billPaid(billId, monthId) {
  return (state.paidBills[monthId] || []).includes(billId);
}

export function addBill(bill) {
  const id = "bill-user-" + Date.now().toString(36);
  state.bills.push({ id, ...bill });
  save();
  return id;
}

export function addToGoal(goalId, amount) {
  const goal = state.goals.find((g) => g.id === goalId);
  if (goal) {
    goal.saved = Math.min(goal.target, goal.saved + amount);
    save();
  }
}

export function addGoal(goal) {
  const id = "goal-user-" + Date.now().toString(36);
  state.goals.push({ id, ...goal });
  save();
  return id;
}

export function setPlanSplit(split) {
  state.planSplit = split;
  save();
}
