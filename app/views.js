// Page renderers for HearthLedger. Each view returns HTML for the current
// month in the store; main.js wires the controls after render.

import { state, monthIncome, monthSpent, monthSaved, monthTransactions, spentByCategory, categoryById, totalBudget, billPaid } from "./store.js";
import { MONTHS } from "./data.js";
import { money, moneyRound, pct, shortDate, monthLabel, escapeHtml } from "./format.js";
import { donut, compareBars } from "./charts.js";

function statCard(kind, label, value, sub) {
  return `<div class="card stat ${kind}">
    <div class="label">${label}</div>
    <div class="value">${value}</div>
    <div class="sub">${sub}</div>
  </div>`;
}

function budgetBarRow(cat, spent) {
  const left = cat.budget - spent;
  const over = left < 0;
  const fillPct = cat.budget ? Math.min(100, pct(spent, cat.budget)) : 0;
  const fillClass = over ? "bar-fill terra" : fillPct > 85 ? "bar-fill amber" : "bar-fill";
  const note = over
    ? `<span class="left">${money(-left)} over budget</span><span>${pct(spent, cat.budget)}% used</span>`
    : `<span class="left">${money(left)} left</span><span>${fillPct}% used</span>`;
  return `<div class="budget-row${over ? " over" : ""}">
    <div class="budget-top"><b>${cat.name}</b><span class="spent"><b>${money(spent)}</b> of ${money(cat.budget)}</span></div>
    <div class="bar-track"><div class="${fillClass}" style="width:${fillPct}%"></div></div>
    <div class="bar-note">${note}</div>
  </div>`;
}

export function viewDashboard() {
  const month = state.month;
  const income = monthIncome(month);
  const spent = monthSpent(month);
  const saved = monthSaved(month);
  const budget = totalBudget();
  const left = budget - spent;
  const byCat = spentByCategory(month);
  const slices = state.categories
    .map((c) => ({ name: c.name, value: byCat[c.id] || 0, color: c.color }))
    .filter((s) => s.value > 0)
    .sort((a, b) => b.value - a.value);
  const topCats = state.categories
    .map((c) => ({ cat: c, spent: byCat[c.id] || 0 }))
    .sort((a, b) => b.spent - a.spent)
    .slice(0, 5);

  const upcoming = state.bills
    .filter((b) => !billPaid(b.id, month))
    .sort((a, b) => a.dueDay - b.dueDay)
    .slice(0, 3);
  const recent = monthTransactions(month).slice(0, 5);
  const goals = state.goals.slice(0, 3);

  const legend = slices.map((s) => `<li><span class="dot" style="background:${s.color}"></span>${s.name}<span class="pct">${pct(s.value, spent)}%</span><span class="amt">${money(s.value)}</span></li>`).join("");

  return `
  <div class="page-head">
    <h1>${monthLabel(month)} — the month so far</h1>
    <p>${escapeHtml(state.month === "2026-11" ? "Payday was the 1st. Rent is paid, the bills are mostly on autopay, and the Christmas fund is nearly there." : "A steady month: rent and bills on time, groceries a touch over, and the emergency fund grew by $300.")}</p>
  </div>

  <div class="grid four" style="margin-bottom:18px">
    ${statCard("income", "Income", money(income), "<b>2 paycheques</b> — Maya $3,450, Tom $2,400")}
    ${statCard("spent", "Spent so far", money(spent), `<b>${pct(spent, income)}%</b> of this month's income`)}
    ${statCard("saved", "Saved this month", money(saved), "Income minus spending — straight to goals")}
    ${statCard("left", "Left in budgets", money(left), left >= 0 ? "Across all spending categories" : "Over the planned budgets — see Budgets")}
  </div>

  <div class="grid main-side">
    <div class="stack">
      <section class="card" aria-labelledby="spending-title">
        <h2 id="spending-title">Where the money went</h2>
        <p class="hint">Every dollar of spending, grouped by category.</p>
        <div class="donut-wrap" style="margin-top:14px">
          ${donut(slices, spent)}
          <ul class="legend">${legend}</ul>
        </div>
      </section>

      <section class="card" aria-labelledby="budgets-title">
        <h2 id="budgets-title">Biggest budgets this month</h2>
        <p class="hint">Housing is fixed; groceries and transport are the ones to watch.</p>
        ${topCats.map(({ cat, spent: s }) => budgetBarRow(cat, s)).join("")}
        <p style="margin:14px 0 0"><a class="btn ghost small" href="#/budgets">See all budgets</a></p>
      </section>
    </div>

    <div class="stack">
      <section class="card" aria-labelledby="bills-title">
        <h2 id="bills-title">Bills still to pay</h2>
        <p class="hint">${upcoming.length ? upcoming.length + " bill" + (upcoming.length > 1 ? "s" : "") + " left in " + monthLabel(month) : "Everything is paid for this month."}</p>
        <ul class="list-plain">
          ${upcoming.map((b) => `<li><div class="grow"><b>${escapeHtml(b.name)}</b><span>Due ${b.dueDay} ${monthLabel(month).split(" ")[0]} · ${b.autopay ? "autopay on" : "pay by hand"}</span></div><span class="amt">${money(b.amount)}</span></li>`).join("") || `<li class="empty">All bills paid — nice work.</li>`}
        </ul>
        <p style="margin:14px 0 0"><a class="btn ghost small" href="#/bills">All bills</a></p>
      </section>

      <section class="card" aria-labelledby="goals-title">
        <h2 id="goals-title">Savings goals</h2>
        <p class="hint">${money(state.goals.reduce((s, g) => s + g.saved, 0))} saved across ${state.goals.length} goals.</p>
        ${goals.map((g) => `<div class="goal">
          <div class="goal-head"><h3>${escapeHtml(g.name)}</h3><span class="target"><b>${money(g.saved)}</b> of ${money(g.target)}</span></div>
          <div class="bar-track"><div class="bar-fill good" style="width:${pct(g.saved, g.target)}%"></div></div>
          <div class="goal-foot"><span>${pct(g.saved, g.target)}% there</span><span>${money(g.target - g.saved)} to go</span></div>
        </div>`).join("")}
        <p style="margin:14px 0 0"><a class="btn ghost small" href="#/goals">All savings goals</a></p>
      </section>

      <section class="card" aria-labelledby="recent-title">
        <h2 id="recent-title">Latest spending</h2>
        <ul class="list-plain">
          ${recent.map((tx) => `<li><div class="grow"><b>${escapeHtml(tx.desc)}</b><span>${shortDate(tx.date)} · ${categoryById(tx.category).name}</span></div><span class="amt">${money(tx.amount)}</span></li>`).join("")}
        </ul>
        <p style="margin:14px 0 0"><a class="btn ghost small" href="#/transactions">All transactions</a></p>
      </section>
    </div>
  </div>`;
}

export function viewTransactions(filter) {
  const month = state.month;
  let list = monthTransactions(month);
  if (filter.category) list = list.filter((tx) => tx.category === filter.category);
  if (filter.search) {
    const q = filter.search.toLowerCase();
    list = list.filter((tx) => tx.desc.toLowerCase().includes(q) || categoryById(tx.category).name.toLowerCase().includes(q));
  }
  const spent = list.reduce((s, tx) => s + tx.amount, 0);
  const options = state.categories.map((c) => `<option value="${c.id}"${filter.category === c.id ? " selected" : ""}>${c.name}</option>`).join("");

  return `
  <div class="page-head">
    <h1>Transactions — ${monthLabel(month)}</h1>
    <p>${list.length} transactions shown, ${money(spent)} in total. Add anything you spend and the dashboard, budgets and planner all update at once.</p>
  </div>

  <div id="tx-notice"></div>

  <section class="card" style="margin-bottom:18px" aria-labelledby="add-title">
    <h2 id="add-title">Add a transaction</h2>
    <form id="add-tx-form">
      <div class="form-row">
        <div class="field"><label for="tx-desc">What was it?</label><input id="tx-desc" name="desc" type="text" placeholder="e.g. GreenMart weekly shop" required maxlength="80"></div>
        <div class="field"><label for="tx-amount">Amount ($)</label><input id="tx-amount" name="amount" type="number" min="0.01" step="0.01" placeholder="0.00" required></div>
      </div>
      <div class="form-row">
        <div class="field"><label for="tx-category">Category</label><select id="tx-category" name="category">${options}</select></div>
        <div class="field"><label for="tx-date">Date</label><input id="tx-date" name="date" type="date" value="${month}-26" required></div>
      </div>
      <button class="btn" type="submit">Add transaction</button>
    </form>
  </section>

  <section class="card" aria-labelledby="list-title">
    <h2 id="list-title">All spending</h2>
    <div class="toolbar" style="margin-top:12px">
      <select id="filter-category" aria-label="Filter by category">
        <option value="">All categories</option>
        ${options}
      </select>
      <input id="filter-search" type="search" placeholder="Search transactions…" value="${escapeHtml(filter.search || "")}" aria-label="Search transactions">
    </div>
    ${list.length ? `<div style="overflow-x:auto"><table>
      <thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead>
      <tbody>
      ${list.map((tx) => `<tr>
        <td>${shortDate(tx.date)}</td>
        <td><span class="desc">${escapeHtml(tx.desc)}</span></td>
        <td><span class="cat-chip">${categoryById(tx.category).name}</span></td>
        <td class="num amount-neg">${money(tx.amount)}</td>
        <td class="num"><button class="btn ghost small" type="button" data-delete-tx="${tx.id}">Delete</button></td>
      </tr>`).join("")}
      </tbody></table></div>` : `<p class="empty">Nothing matches those filters. Try another category or clear the search.</p>`}
  </section>`;
}

export function viewBudgets() {
  const month = state.month;
  const byCat = spentByCategory(month);
  const budget = totalBudget();
  const spent = monthSpent(month);
  const overCount = state.categories.filter((c) => (byCat[c.id] || 0) > c.budget).length;

  // This month vs last month, top 6 categories by this month's spend.
  const other = MONTHS.find((m) => m.id !== month);
  const otherByCat = other ? spentByCategory(other.id) : {};
  const compare = state.categories
    .map((c) => ({ name: c.name, a: byCat[c.id] || 0, b: otherByCat[c.id] || 0 }))
    .sort((x, y) => y.a - x.a)
    .slice(0, 6);

  return `
  <div class="page-head">
    <h1>Budgets — ${monthLabel(month)}</h1>
    <p>Every category gets a monthly limit. Change a limit and the dashboard updates with it. ${overCount ? overCount + " categor" + (overCount > 1 ? "ies are" : "y is") + " over budget right now." : "Nothing is over budget right now."}</p>
  </div>

  <div id="budget-notice"></div>

  <div class="grid three" style="margin-bottom:18px">
    ${statCard("left", "Total planned", money(budget), "Across " + state.categories.length + " categories")}
    ${statCard("spent", "Spent so far", money(spent), `<b>${pct(spent, budget)}%</b> of the plan used`)}
    ${statCard("saved", "Still in the plan", money(budget - spent), overCount ? overCount + " categor" + (overCount > 1 ? "ies" : "y") + " over their limit" : "Every category inside its limit")}
  </div>

  <div class="grid main-side">
    <section class="card" aria-labelledby="cats-title">
      <h2 id="cats-title">Category budgets</h2>
      <p class="hint">Tap a limit to change it.</p>
      ${state.categories.map((c) => {
        const s = byCat[c.id] || 0;
        return `<div class="budget-row${s > c.budget ? " over" : ""}">
          <div class="budget-top"><b>${c.name}</b><span class="spent"><b>${money(s)}</b> of <span class="inline-edit">$<input type="number" min="0" step="5" value="${c.budget}" data-budget-for="${c.id}" aria-label="Monthly budget for ${c.name}"></span></span></div>
          <div class="bar-track"><div class="${s > c.budget ? "bar-fill terra" : pct(s, c.budget) > 85 ? "bar-fill amber" : "bar-fill"}" style="width:${Math.min(100, pct(s, c.budget))}%"></div></div>
          <div class="bar-note"><span class="left">${s > c.budget ? money(s - c.budget) + " over budget" : money(c.budget - s) + " left"}</span><span>${pct(s, c.budget)}% used</span></div>
        </div>`;
      }).join("")}
    </section>

    <section class="card" aria-labelledby="compare-title">
      <h2 id="compare-title">This month vs last month</h2>
      <p class="hint">Where spending moved since ${other ? monthLabel(other.id) : "last month"}.</p>
      <div class="compare-list">${compareBars(compare)}</div>
    </section>
  </div>`;
}

export function viewBills() {
  const month = state.month;
  const total = state.bills.reduce((s, b) => s + b.amount, 0);
  const paid = state.bills.filter((b) => billPaid(b.id, month));
  const paidTotal = paid.reduce((s, b) => s + b.amount, 0);
  const unpaid = state.bills.filter((b) => !billPaid(b.id, month)).sort((a, b) => a.dueDay - b.dueDay);
  const today = 26; // the household checks the book on the 26th
  const sorted = [...state.bills].sort((a, b) => a.dueDay - b.dueDay);

  return `
  <div class="page-head">
    <h1>Bills — ${monthLabel(month)}</h1>
    <p>${state.bills.length} regular bills, ${money(total)} a month. ${paid.length} paid, ${unpaid.length} still to go. Mark a bill paid and it moves off the dashboard's list.</p>
  </div>

  <div id="bill-notice"></div>

  <div class="grid three" style="margin-bottom:18px">
    ${statCard("left", "Bills this month", money(total), state.bills.filter((b) => b.autopay).length + " on autopay")}
    ${statCard("saved", "Already paid", money(paidTotal), paid.length + " of " + state.bills.length + " bills")}
    ${statCard("spent", "Still to pay", money(total - paidTotal), unpaid.length ? "Next: " + unpaid[0].name + " — " + money(unpaid[0].amount) : "Nothing left to pay")}
  </div>

  <div class="grid main-side">
    <section class="card" aria-labelledby="due-title">
      <h2 id="due-title">All bills, by due date</h2>
      <ul class="list-plain">
        ${sorted.map((b) => {
          const isPaid = billPaid(b.id, month);
          const dueClass = !isPaid && b.dueDay <= today ? "soon" : "ok";
          const dueText = isPaid ? "Paid" : b.dueDay <= today ? "Due now — " + b.dueDay + " " + monthLabel(month).split(" ")[0] : "Due " + b.dueDay + " " + monthLabel(month).split(" ")[0];
          return `<li>
            <div class="grow"><b>${escapeHtml(b.name)}</b><span class="bill-due ${dueClass}">${dueText}</span> · <span>${categoryById(b.category).name}${b.autopay ? " · autopay" : ""}</span></div>
            <span class="amt">${money(b.amount)}</span>
            ${isPaid ? `<span class="pill good">Paid</span>` : `<button class="btn small" type="button" data-pay-bill="${b.id}">Mark paid</button>`}
          </li>`;
        }).join("")}
      </ul>
    </section>

    <section class="card" aria-labelledby="add-bill-title">
      <h2 id="add-bill-title">Add a regular bill</h2>
      <p class="hint">Rent, utilities, insurance — anything that comes round every month.</p>
      <form id="add-bill-form">
        <div class="field"><label for="bill-name">Bill name</label><input id="bill-name" name="name" type="text" placeholder="e.g. Water — City Water" required maxlength="80"></div>
        <div class="form-row">
          <div class="field"><label for="bill-amount">Amount ($)</label><input id="bill-amount" name="amount" type="number" min="0.01" step="0.01" placeholder="0.00" required></div>
          <div class="field"><label for="bill-day">Due day of month</label><input id="bill-day" name="dueDay" type="number" min="1" max="31" value="15" required></div>
        </div>
        <div class="field"><label for="bill-category">Category</label><select id="bill-category" name="category">${state.categories.map((c) => `<option value="${c.id}">${c.name}</option>`).join("")}</select></div>
        <div class="field"><label><input type="checkbox" name="autopay" style="width:auto"> Paid automatically (autopay)</label></div>
        <button class="btn" type="submit">Add bill</button>
      </form>
    </section>
  </div>`;
}

export function viewGoals() {
  const savedTotal = state.goals.reduce((s, g) => s + g.saved, 0);
  const targetTotal = state.goals.reduce((s, g) => s + g.target, 0);
  const monthlyTotal = state.goals.reduce((s, g) => s + g.monthly, 0);

  return `
  <div class="page-head">
    <h1>Savings goals</h1>
    <p>Money with a job. ${money(savedTotal)} saved toward ${money(targetTotal)} of goals, at ${money(monthlyTotal)} a month between them.</p>
  </div>

  <div id="goal-notice"></div>

  <div class="grid three" style="margin-bottom:18px">
    ${statCard("saved", "Saved in total", money(savedTotal), `<b>${pct(savedTotal, targetTotal)}%</b> of all goals funded`)}
    ${statCard("income", "Going in monthly", money(monthlyTotal), "Automatic transfers on payday")}
    ${statCard("left", "Still to save", money(targetTotal - savedTotal), state.goals.length + " goals open")}
  </div>

  <div class="grid main-side">
    <div class="stack">
      ${state.goals.map((g) => {
        const remaining = g.target - g.saved;
        const monthsLeft = g.monthly > 0 ? Math.ceil(remaining / g.monthly) : 0;
        return `<section class="card" aria-label="${escapeHtml(g.name)}">
          <div class="goal-head"><h2>${escapeHtml(g.name)}</h2><span class="target"><b>${money(g.saved)}</b> of ${money(g.target)}</span></div>
          <p class="hint">${escapeHtml(g.note)}</p>
          <div class="bar-track"><div class="bar-fill good" style="width:${pct(g.saved, g.target)}%"></div></div>
          <div class="goal-foot"><span><b>${pct(g.saved, g.target)}% there</b> · ${money(g.monthly)} a month</span><span>${remaining > 0 ? money(remaining) + " to go — about " + monthsLeft + " month" + (monthsLeft === 1 ? "" : "s") + " at this rate" : "Goal reached!"}</span></div>
          <form class="top-up" data-goal="${g.id}" style="margin-top:12px">
            <div class="inline-edit">
              <label for="topup-${g.id}" style="font-size:13px;font-weight:700">Add to this goal:</label>
              <span>$</span><input id="topup-${g.id}" name="amount" type="number" min="1" step="5" value="50" required>
              <button class="btn small" type="submit">Add money</button>
            </div>
          </form>
        </section>`;
      }).join("")}
    </div>

    <section class="card" aria-labelledby="new-goal-title">
      <h2 id="new-goal-title">Start a new goal</h2>
      <p class="hint">A holiday, a new car, a house deposit — name it, price it, and the monthly amount that gets you there.</p>
      <form id="add-goal-form">
        <div class="field"><label for="goal-name">Goal name</label><input id="goal-name" name="name" type="text" placeholder="e.g. New sofa" required maxlength="80"></div>
        <div class="field"><label for="goal-note">What is it for?</label><input id="goal-note" name="note" type="text" placeholder="e.g. Replace the sagging one in the living room" maxlength="120"></div>
        <div class="form-row">
          <div class="field"><label for="goal-target">Target ($)</label><input id="goal-target" name="target" type="number" min="1" step="10" placeholder="1000" required></div>
          <div class="field"><label for="goal-monthly">Per month ($)</label><input id="goal-monthly" name="monthly" type="number" min="1" step="5" placeholder="100" required></div>
        </div>
        <button class="btn" type="submit">Create goal</button>
      </form>
      <div class="tip" style="margin-top:18px"><strong>How the Hartleys save</strong><br>Payday money moves to goals first, before spending starts. The emergency fund comes before the holiday — boring, but it is why a broken boiler never became a debt.</div>
    </section>
  </div>`;
}

export function viewPlanner() {
  const month = state.month;
  const income = monthIncome(month);
  const split = state.planSplit;
  const needsActual = ["housing", "groceries", "utilities", "transport", "health"].reduce((s, id) => s + (spentByCategory(month)[id] || 0), 0);
  const wantsActual = ["dining", "entertainment", "clothing", "kids", "subscriptions"].reduce((s, id) => s + (spentByCategory(month)[id] || 0), 0);
  const savedActual = monthSaved(month);

  const planRows = [
    { key: "needs", name: "Needs", desc: "Rent, food, bills, travel, health — the must-pays.", actual: needsActual },
    { key: "wants", name: "Wants", desc: "Eating out, fun, clothes, treats — the nice-to-haves.", actual: wantsActual },
    { key: "savings", name: "Savings & goals", desc: "Emergency fund, holidays, the next car.", actual: savedActual },
  ];

  const totalPct = split.needs + split.wants + split.savings;

  return `
  <div class="page-head">
    <h1>Budget planner — the 50 / 30 / 20 rule</h1>
    <p>A classic household split: about half of take-home pay on needs, a third on wants, a fifth saved. Drag the sliders to fit the Hartleys' real life, and see how this month measures up.</p>
  </div>

  <div class="grid main-side">
    <section class="card" aria-labelledby="plan-title">
      <h2 id="plan-title">Your plan for ${monthLabel(month)}</h2>
      <p class="hint">Monthly take-home pay: <b>${money(income)}</b>. The three shares must add to 100% — currently <b>${totalPct}%</b>${totalPct !== 100 ? " — adjust a slider to balance it." : "."}</p>
      ${planRows.map((row) => {
        const share = split[row.key];
        const planned = (income * share) / 100;
        const diff = planned - row.actual;
        const diffText = diff >= 0 ? money(diff) + " under plan" : money(-diff) + " over plan";
        return `<div class="plan-row">
          <div class="plan-name">${row.name} — ${share}%<span>${row.desc}</span></div>
          <input type="range" min="0" max="100" step="5" value="${share}" data-plan="${row.key}" aria-label="${row.name} share, percent of income">
          <div class="plan-amt">${money(planned)}</div>
          <div class="plan-note" style="grid-column:1 / -1;font-size:13px;color:var(--ink-soft)">Actually spent or saved: <b>${money(row.actual)}</b> — ${diffText} this month.</div>
        </div>`;
      }).join("")}
      <div class="plan-total"><span>Planned total</span><span>${money((income * totalPct) / 100)}</span></div>
      <p style="margin:16px 0 0"><a class="btn ghost" href="#/budgets">Fine-tune by category</a></p>
    </section>

    <div class="stack">
      <section class="card" aria-labelledby="rule-title">
        <h2 id="rule-title">How the rule works</h2>
        <p class="hint">Needs are the bills you cannot skip. Wants make life good. Savings buy the future. If needs eat more than half your pay, trim wants first — never savings.</p>
        <ul class="list-plain">
          <li><div class="grow"><b>50% — Needs</b><span>Rent, groceries, utilities, transport, health</span></div><span class="amt">${money(income * 0.5)}</span></li>
          <li><div class="grow"><b>30% — Wants</b><span>Dining out, entertainment, clothes, treats</span></div><span class="amt">${money(income * 0.3)}</span></li>
          <li><div class="grow"><b>20% — Savings</b><span>Emergency fund, goals, extra debt payments</span></div><span class="amt">${money(income * 0.2)}</span></li>
        </ul>
      </section>
      <div class="tip"><strong>This month's verdict</strong><br>
      Needs are running at ${pct(needsActual, income)}% of pay — ${needsActual > income * 0.55 ? "a little high, mostly the rent; the family keeps wants tight to make room." : "inside the 50% guide, helped by the fixed rent."}
      Wants sit at ${pct(wantsActual, income)}%, and ${money(savedActual)} (${pct(savedActual, income)}% of pay) went to savings — ${savedActual >= income * 0.2 ? "right on the 20% target." : "just under the 20% target; the Christmas fund top-up will close the gap."}</div>
    </div>
  </div>`;
}
