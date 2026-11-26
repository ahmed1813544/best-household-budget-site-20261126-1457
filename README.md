# HearthLedger — the Hartley household budget

[![make.fun bounty](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/ahmed1813544/best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/ahmed1813544/best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

A household budget site for the fictional Hartley household — Maya and Tom,
Lena (9) and Milo (6) — built as an entry for the [make.fun best household
budget site bounty](https://make.fun/bounty/best-household-budget-site-20261126-1457).
It runs entirely from static files, with no network request at all: open
`app/index.html` in any browser and it works, on a desktop and on a phone.

## What it does

- **Dashboard** — income, spending, savings and what's left in the budgets for
  the month, a spending-by-category donut, the biggest budget bars, bills still
  to pay, savings goals and the latest spending, all with real figures.
- **Transactions** — every transaction for the month, with a working add form,
  category filter and search. Adding one updates every total on the site.
- **Budgets** — a monthly limit per category with progress bars and over-budget
  warnings; limits are editable in place. A this-month vs last-month comparison
  shows where spending moved.
- **Bills** — all nine regular bills by due date, mark-paid buttons, and an add
  form for new regular bills.
- **Savings goals** — four goals with progress, monthly amounts and top-up
  forms, plus a form to start a new goal.
- **Budget planner** — the 50 / 30 / 20 rule with sliders for needs, wants and
  savings, compared against what the household actually spent and saved.
- **Month switcher** — flip between October and November 2026 in the top bar;
  every page follows the month.

Edits are kept in the browser (localStorage), so the book you keep stays yours.

## Layout

```
app/
  index.html   — shell: top bar, month switcher, navigation, footer
  style.css    — the whole design: pine green, cream paper, harvest amber
  data.js      — seed figures for the household (two months of data)
  store.js     — state: totals, edits, saving to localStorage
  format.js    — money and date formatting
  charts.js    — SVG donut and month-comparison bars
  views.js     — the six pages
  main.js      — hash router and control wiring
main.ts        — hands the site in: copies app/ and screenshots/ to the
                 output dir and writes dossier.json
vendor/
  makefun-frontend.ts — the kit's dossier library, unchanged
screenshots/  — real renders of the site in headless Chromium
```

## Run it locally

```sh
node serve.ts        # serves app/ at http://localhost:8080
```

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see [LICENSE](LICENSE).
