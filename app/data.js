// Seed data for HearthLedger: the fictional Hartley household — Maya and Tom,
// two kids (Lena, 9, and Milo, 6), one rented house, one car. All figures are
// invented sample figures so every page opens full and every total adds up.

export const HOUSEHOLD = {
  name: "The Hartley household",
  members: "Maya & Tom, Lena (9) and Milo (6)",
  home: "3-bed rented house, one car",
};

export const MONTHS = [
  { id: "2026-10", label: "October 2026" },
  { id: "2026-11", label: "November 2026" },
];

export const CATEGORIES = [
  { id: "housing", name: "Housing", color: "#1e4d3b", budget: 1450 },
  { id: "groceries", name: "Groceries", color: "#2e7d4f", budget: 620 },
  { id: "utilities", name: "Utilities", color: "#5b8a72", budget: 210 },
  { id: "transport", name: "Transport", color: "#e9a13b", budget: 260 },
  { id: "dining", name: "Dining out", color: "#c96f4a", budget: 240 },
  { id: "entertainment", name: "Entertainment", color: "#7a6fb0", budget: 150 },
  { id: "health", name: "Health", color: "#4a90a4", budget: 180 },
  { id: "kids", name: "Kids", color: "#d97b9f", budget: 220 },
  { id: "clothing", name: "Clothing", color: "#8a6d3b", budget: 120 },
  { id: "subscriptions", name: "Subscriptions", color: "#9a8c6b", budget: 86 },
];

export const INCOME = {
  "2026-10": [
    { id: "inc-oct-1", source: "Maya — salary, Northgate Clinic", amount: 3450, date: "2026-10-01" },
    { id: "inc-oct-2", source: "Tom — salary, Alder & Co", amount: 2400, date: "2026-10-01" },
  ],
  "2026-11": [
    { id: "inc-nov-1", source: "Maya — salary, Northgate Clinic", amount: 3450, date: "2026-11-01" },
    { id: "inc-nov-2", source: "Tom — salary, Alder & Co", amount: 2400, date: "2026-11-01" },
  ],
};

// Spending transactions. type is always "spend" here; income lives in INCOME.
export const TRANSACTIONS = {
  "2026-10": [
    { id: "tx-oct-01", date: "2026-10-01", desc: "Monthly rent", category: "housing", amount: 1450 },
    { id: "tx-oct-02", date: "2026-10-03", desc: "GreenMart weekly shop", category: "groceries", amount: 148.20 },
    { id: "tx-oct-03", date: "2026-10-04", desc: "Electricity bill", category: "utilities", amount: 121.40 },
    { id: "tx-oct-04", date: "2026-10-05", desc: "Petrol — Shell station", category: "transport", amount: 54.00 },
    { id: "tx-oct-05", date: "2026-10-06", desc: "Pizza night with the kids", category: "dining", amount: 38.50 },
    { id: "tx-oct-06", date: "2026-10-08", desc: "Pharmacy — Lena's inhaler", category: "health", amount: 24.90 },
    { id: "tx-oct-07", date: "2026-10-10", desc: "GreenMart weekly shop", category: "groceries", amount: 162.75 },
    { id: "tx-oct-08", date: "2026-10-11", desc: "Cinema — family film", category: "entertainment", amount: 41.00 },
    { id: "tx-oct-09", date: "2026-10-12", desc: "Internet bill", category: "utilities", amount: 65.00 },
    { id: "tx-oct-10", date: "2026-10-14", desc: "Piano lessons — Lena", category: "kids", amount: 90.00 },
    { id: "tx-oct-11", date: "2026-10-15", desc: "Bus passes — Tom", category: "transport", amount: 62.00 },
    { id: "tx-oct-12", date: "2026-10-17", desc: "GreenMart weekly shop", category: "groceries", amount: 139.40 },
    { id: "tx-oct-13", date: "2026-10-18", desc: "Lunch out — Maya & Tom", category: "dining", amount: 46.20 },
    { id: "tx-oct-14", date: "2026-10-20", desc: "Winter coats — Lena & Milo", category: "clothing", amount: 118.00 },
    { id: "tx-oct-15", date: "2026-10-21", desc: "Dentist check-up — Tom", category: "health", amount: 85.00 },
    { id: "tx-oct-16", date: "2026-10-24", desc: "GreenMart weekly shop", category: "groceries", amount: 154.60 },
    { id: "tx-oct-17", date: "2026-10-25", desc: "Streaming bundle", category: "subscriptions", amount: 34.00 },
    { id: "tx-oct-18", date: "2026-10-26", desc: "Car insurance", category: "transport", amount: 118.00 },
    { id: "tx-oct-19", date: "2026-10-28", desc: "Board games — family night", category: "entertainment", amount: 32.95 },
    { id: "tx-oct-20", date: "2026-10-31", desc: "Halloween pumpkins & sweets", category: "kids", amount: 28.40 },
  ],
  "2026-11": [
    { id: "tx-nov-01", date: "2026-11-01", desc: "Monthly rent", category: "housing", amount: 1450 },
    { id: "tx-nov-02", date: "2026-11-02", desc: "GreenMart weekly shop", category: "groceries", amount: 152.30 },
    { id: "tx-nov-03", date: "2026-11-03", desc: "Petrol — Shell station", category: "transport", amount: 48.50 },
    { id: "tx-nov-04", date: "2026-11-05", desc: "Electricity bill", category: "utilities", amount: 132.10 },
    { id: "tx-nov-05", date: "2026-11-06", desc: "School lunches — Lena & Milo", category: "kids", amount: 64.00 },
    { id: "tx-nov-06", date: "2026-11-07", desc: "Takeaway — Friday treat", category: "dining", amount: 42.80 },
    { id: "tx-nov-07", date: "2026-11-08", desc: "GreenMart weekly shop", category: "groceries", amount: 141.90 },
    { id: "tx-nov-08", date: "2026-11-09", desc: "Dentist — Milo filling", category: "health", amount: 60.00 },
    { id: "tx-nov-09", date: "2026-11-10", desc: "Piano lessons — Lena", category: "kids", amount: 90.00 },
    { id: "tx-nov-10", date: "2026-11-11", desc: "Cinema — Saturday matinee", category: "entertainment", amount: 36.00 },
    { id: "tx-nov-11", date: "2026-11-12", desc: "Internet bill", category: "utilities", amount: 65.00 },
    { id: "tx-nov-12", date: "2026-11-13", desc: "New trainers — Tom", category: "clothing", amount: 74.95 },
    { id: "tx-nov-13", date: "2026-11-14", desc: "GreenMart weekly shop", category: "groceries", amount: 158.45 },
    { id: "tx-nov-14", date: "2026-11-15", desc: "Lunch out — Maya & Tom", category: "dining", amount: 52.40 },
    { id: "tx-nov-15", date: "2026-11-16", desc: "Bus passes — Tom", category: "transport", amount: 62.00 },
    { id: "tx-nov-16", date: "2026-11-17", desc: "Pharmacy — vitamins", category: "health", amount: 31.20 },
    { id: "tx-nov-17", date: "2026-11-18", desc: "Streaming bundle", category: "subscriptions", amount: 34.00 },
    { id: "tx-nov-18", date: "2026-11-19", desc: "GreenMart weekly shop", category: "groceries", amount: 147.10 },
    { id: "tx-nov-19", date: "2026-11-20", desc: "Car insurance", category: "transport", amount: 118.00 },
    { id: "tx-nov-20", date: "2026-11-21", desc: "Birthday gift — Grandma", category: "kids", amount: 45.00 },
    { id: "tx-nov-21", date: "2026-11-22", desc: "Takeaway — Sunday roast swap", category: "dining", amount: 39.60 },
    { id: "tx-nov-22", date: "2026-11-23", desc: "Library fines & book sale", category: "entertainment", amount: 12.50 },
    { id: "tx-nov-23", date: "2026-11-24", desc: "GreenMart weekly shop", category: "groceries", amount: 139.85 },
    { id: "tx-nov-24", date: "2026-11-25", desc: "Water bill", category: "utilities", amount: 48.30 },
    { id: "tx-nov-25", date: "2026-11-26", desc: "Petrol — Shell station", category: "transport", amount: 51.20 },
  ],
};

export const BILLS = [
  { id: "bill-rent", name: "Rent — 14 Willow Lane", amount: 1450, dueDay: 1, category: "housing", autopay: true },
  { id: "bill-electric", name: "Electricity — City Power", amount: 132.10, dueDay: 5, category: "utilities", autopay: true },
  { id: "bill-piano", name: "Piano lessons — Lena", amount: 90, dueDay: 10, category: "kids", autopay: false },
  { id: "bill-internet", name: "Internet — Fibre 500", amount: 65, dueDay: 12, category: "utilities", autopay: true },
  { id: "bill-water", name: "Water — City Water", amount: 48.30, dueDay: 18, category: "utilities", autopay: true },
  { id: "bill-car", name: "Car insurance — SafeDrive", amount: 118, dueDay: 20, category: "transport", autopay: true },
  { id: "bill-phone", name: "Mobile phones — Maya & Tom", amount: 92, dueDay: 22, category: "subscriptions", autopay: true },
  { id: "bill-gym", name: "Gym — Riverside Fitness", amount: 45, dueDay: 25, category: "health", autopay: false },
  { id: "bill-stream", name: "Streaming bundle", amount: 34, dueDay: 28, category: "subscriptions", autopay: true },
];

export const GOALS = [
  { id: "goal-emergency", name: "Emergency fund", note: "Three months of essentials, for peace of mind.", target: 6000, saved: 4250, monthly: 300 },
  { id: "goal-holiday", name: "Summer holiday — seaside cottage", note: "Two weeks by the coast next July.", target: 2400, saved: 1180, monthly: 200 },
  { id: "goal-car", name: "Next car deposit", note: "Replace the old hatchback in 2028.", target: 8000, saved: 2900, monthly: 250 },
  { id: "goal-christmas", name: "Christmas fund", note: "Gifts, food and the tree, no January debt.", target: 900, saved: 640, monthly: 100 },
];

// The planner's starting split, as shares of take-home pay.
export const PLAN_SPLIT = { needs: 55, wants: 25, savings: 20 };
