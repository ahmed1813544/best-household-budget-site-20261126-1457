// HearthLedger bootstrap: hash routing, month switching, and wiring for every
// control the views render. All state lives in store.js; this file only moves
// between pages and handles clicks and forms.

import { state, save, setMonth, stepMonth, monthIndex, addTransaction, deleteTransaction, setCategoryBudget, markBillPaid, addBill, addToGoal, addGoal, setPlanSplit } from "./store.js";
import { MONTHS } from "./data.js";
import { monthLabel, money } from "./format.js";
import { viewDashboard, viewTransactions, viewBudgets, viewBills, viewGoals, viewPlanner } from "./views.js";

const viewEl = document.getElementById("view");
const monthLabelEl = document.getElementById("month-label");
const prevBtn = document.getElementById("month-prev");
const nextBtn = document.getElementById("month-next");
const navNoteEl = document.getElementById("nav-note-line");

let txFilter = { category: "", search: "" };

function renderMonthChrome() {
  monthLabelEl.textContent = monthLabel(state.month);
  prevBtn.disabled = monthIndex() <= 0;
  nextBtn.disabled = monthIndex() >= MONTHS.length - 1;
  const left = state.categories.reduce((s, c) => s + c.budget, 0) -
    (state.transactions[state.month] || []).reduce((s, tx) => s + tx.amount, 0);
  navNoteEl.textContent = "Left to spend: " + money(left);
}

function currentRoute() {
  const hash = location.hash || "#/";
  const route = hash.replace(/^#\/?/, "").split("/")[0] || "dashboard";
  return ["dashboard", "transactions", "budgets", "bills", "goals", "planner"].includes(route) ? route : "dashboard";
}

function render() {
  renderMonthChrome();
  const route = currentRoute();
  document.querySelectorAll(".sidenav a").forEach((a) => {
    a.classList.toggle("active", a.dataset.route === route);
  });
  if (route === "dashboard") viewEl.innerHTML = viewDashboard();
  else if (route === "transactions") viewEl.innerHTML = viewTransactions(txFilter);
  else if (route === "budgets") viewEl.innerHTML = viewBudgets();
  else if (route === "bills") viewEl.innerHTML = viewBills();
  else if (route === "goals") viewEl.innerHTML = viewGoals();
  else viewEl.innerHTML = viewPlanner();
  wireView(route);
}

function notice(selector, text, kind) {
  const el = document.querySelector(selector);
  if (el) el.innerHTML = `<div class="notice${kind === "amber" ? " amber" : ""}">${text}</div>`;
}

function wireView(route) {
  if (route === "transactions") {
    const form = document.getElementById("add-tx-form");
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const data = new FormData(form);
      const amount = Number(data.get("amount"));
      const date = String(data.get("date"));
      if (!data.get("desc") || !(amount > 0) || !date) return;
      addTransaction({
        date,
        desc: String(data.get("desc")).trim(),
        category: String(data.get("category")),
        amount: Math.round(amount * 100) / 100,
      });
      txFilter = { category: "", search: "" };
      render();
      notice("#tx-notice", "Added “" + String(data.get("desc")).trim() + "” — " + money(amount) + ". Every total on the site now includes it.");
    });
    document.getElementById("filter-category").addEventListener("change", (event) => {
      txFilter.category = event.target.value;
      render();
    });
    document.getElementById("filter-search").addEventListener("input", (event) => {
      txFilter.search = event.target.value;
      // Re-render the list, keeping the search box focused.
      render();
      const box = document.getElementById("filter-search");
      box.focus();
      box.setSelectionRange(box.value.length, box.value.length);
    });
  }

  if (route === "budgets") {
    document.querySelectorAll("[data-budget-for]").forEach((input) => {
      input.addEventListener("change", () => {
        const value = Number(input.value);
        if (value >= 0) {
          setCategoryBudget(input.dataset.budgetFor, value);
          render();
          notice("#budget-notice", "Budget updated to " + money(value) + " a month.");
        }
      });
    });
  }

  if (route === "bills") {
    const form = document.getElementById("add-bill-form");
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const data = new FormData(form);
      const amount = Number(data.get("amount"));
      const dueDay = Number(data.get("dueDay"));
      if (!data.get("name") || !(amount > 0) || !(dueDay >= 1 && dueDay <= 31)) return;
      addBill({
        name: String(data.get("name")).trim(),
        amount: Math.round(amount * 100) / 100,
        dueDay,
        category: String(data.get("category")),
        autopay: data.get("autopay") === "on",
      });
      render();
      notice("#bill-notice", "Added “" + String(data.get("name")).trim() + "” — " + money(amount) + ", due day " + dueDay + ".");
    });
  }

  if (route === "goals") {
    document.querySelectorAll(".top-up").forEach((form) => {
      form.addEventListener("submit", (event) => {
        event.preventDefault();
        const data = new FormData(form);
        const amount = Number(data.get("amount"));
        if (!(amount > 0)) return;
        addToGoal(form.dataset.goal, amount);
        render();
        notice("#goal-notice", "Added " + money(amount) + " to the goal. Keep going — small, regular top-ups are what get goals finished.");
      });
    });
    const goalForm = document.getElementById("add-goal-form");
    goalForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const data = new FormData(goalForm);
      const target = Number(data.get("target"));
      const monthly = Number(data.get("monthly"));
      if (!data.get("name") || !(target > 0) || !(monthly > 0)) return;
      addGoal({
        name: String(data.get("name")).trim(),
        note: String(data.get("note") || "A new goal for the household.").trim(),
        target,
        saved: 0,
        monthly,
      });
      render();
      notice("#goal-notice", "Goal created: “" + String(data.get("name")).trim() + "” — " + money(target) + " at " + money(monthly) + " a month.");
    });
  }

  if (route === "planner") {
    document.querySelectorAll("[data-plan]").forEach((slider) => {
      slider.addEventListener("input", () => {
        const next = { ...state.planSplit, [slider.dataset.plan]: Number(slider.value) };
        setPlanSplit(next);
        render();
      });
    });
  }
}

// Clicks that work on any page: delete a transaction, mark a bill paid.
document.addEventListener("click", (event) => {
  const del = event.target.closest("[data-delete-tx]");
  if (del) {
    deleteTransaction(state.month, del.dataset.deleteTx);
    render();
    notice("#tx-notice", "Transaction deleted. Totals updated.");
    return;
  }
  const pay = event.target.closest("[data-pay-bill]");
  if (pay) {
    markBillPaid(pay.dataset.payBill, state.month);
    render();
    notice("#bill-notice", "Bill marked paid for " + monthLabel(state.month) + ".");
  }
});

prevBtn.addEventListener("click", () => { stepMonth(-1); render(); });
nextBtn.addEventListener("click", () => { stepMonth(1); render(); });
window.addEventListener("hashchange", render);

save();
render();
