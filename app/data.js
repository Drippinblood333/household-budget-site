// HomeBudget — data for the fictional Rivera household, November 2026.
// Every figure below is invented demo data. The numbers tie out:
// income 6850 = fixed 3690 + variable actual 1389 + savings 1200 + leftover 571.
const BUDGET = {
  month: 'November 2026',
  household: 'The Rivera Household',
  members: 'Maya & Tom Rivera + one child',
  currency: '$',
  income: [
    { source: 'Maya — salary (take-home)', amount: 3900 },
    { source: 'Tom — salary (take-home)', amount: 2950 },
  ],
  fixed: [
    { name: 'Rent', amount: 1850, note: '2-bed apartment, due 1st' },
    { name: 'Childcare', amount: 780, note: 'After-school care' },
    { name: 'Car payment', amount: 385, note: '2019 sedan, 14 payments left' },
    { name: 'Insurance', amount: 320, note: 'Health + auto + renters' },
    { name: 'Utilities', amount: 210, note: 'Electric, water, gas' },
    { name: 'Internet & phone', amount: 145, note: 'Fiber + 2 mobile lines' },
  ],
  // Planned vs actual for November. Planned variable total 1400, actual 1389.
  variable: [
    { name: 'Groceries', planned: 580, actual: 612, note: 'Weekly shop + Thanksgiving extras' },
    { name: 'Dining out', planned: 180, actual: 148, note: 'Takeout twice a week, kept in check' },
    { name: 'Transport & fuel', planned: 200, actual: 186, note: 'Gas + two rideshares' },
    { name: 'Clothing', planned: 80, actual: 96, note: 'Winter coats for the kid' },
    { name: 'Entertainment', planned: 90, actual: 74, note: 'One movie night + streaming' },
    { name: 'Household', planned: 100, actual: 88, note: 'Cleaning + small repairs' },
    { name: 'Health', planned: 110, actual: 120, note: 'Pharmacy + dentist copay' },
    { name: 'Everyday misc', planned: 60, actual: 65, note: 'Gifts, postage, odds and ends' },
  ],
  savings: [
    { name: 'Emergency fund', monthly: 600, goal: 12000, saved: 7450, note: '$600 a month until 6 months of essentials' },
    { name: 'Retirement (401k)', monthly: 450, goal: 250000, saved: 48300, note: 'Payroll deduction + employer match' },
    { name: 'Family vacation', monthly: 150, goal: 2400, saved: 1860, note: 'Beach trip next summer' },
    { name: 'New car fund', monthly: 0, goal: 8000, saved: 2150, note: 'Paused while the emergency fund builds' },
  ],
  // Total spending (fixed + variable actual) by month, Dec 2025 – Nov 2026.
  trend: [
    { month: 'Dec', total: 5150 }, { month: 'Jan', total: 4980 },
    { month: 'Feb', total: 5020 }, { month: 'Mar', total: 5210 },
    { month: 'Apr', total: 5075 }, { month: 'May', total: 5120 },
    { month: 'Jun', total: 5300 }, { month: 'Jul', total: 5440 },
    { month: 'Aug', total: 5190 }, { month: 'Sep', total: 5060 },
    { month: 'Oct', total: 5115 }, { month: 'Nov', total: 5079 },
  ],
  transactions: [
    { date: 'Nov 26', where: 'Whole Foods Market', category: 'Groceries', amount: 86.40 },
    { date: 'Nov 25', where: 'Shell', category: 'Transport & fuel', amount: 42.10 },
    { date: 'Nov 24', where: 'CVS Pharmacy', category: 'Health', amount: 38.75 },
    { date: 'Nov 23', where: "Trader Joe's", category: 'Groceries', amount: 74.20 },
    { date: 'Nov 22', where: 'Chipotle', category: 'Dining out', amount: 24.60 },
    { date: 'Nov 21', where: 'AMC Theatres', category: 'Entertainment', amount: 32.00 },
    { date: 'Nov 20', where: 'Amazon', category: 'Household', amount: 41.30 },
    { date: 'Nov 19', where: 'H&M', category: 'Clothing', amount: 58.90 },
    { date: 'Nov 18', where: 'Costco', category: 'Groceries', amount: 132.50 },
    { date: 'Nov 17', where: 'Uber', category: 'Transport & fuel', amount: 18.40 },
  ],
  tips: [
    { title: 'Plan meals on Sunday', text: 'A weekly menu and one big shop stops the midweek takeout run. Cook double on Sunday and freeze half.', save: 60 },
    { title: 'Swap to store-brand staples', text: 'Rice, oats, canned beans and cleaning basics taste the same for 20–30% less. Keep the brands you truly notice.', save: 45 },
    { title: 'Use the 24-hour rule', text: 'Any non-essential over $30 waits a day. Most of it never gets bought — and the rest is a deliberate choice.', save: 40 },
    { title: 'Carpool twice a week', text: 'Sharing the school run and the commute with a neighbour cuts two fuel fill-ups a month.', save: 35 },
    { title: 'Cancel the subscriptions you forgot', text: 'Two streaming services nobody opened in a month. Check the last 30 days before renewing anything.', save: 28 },
  ],
};

function sum(list, key) { return list.reduce((t, x) => t + x[key], 0); }
function money(n) {
  return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: n % 1 ? 2 : 0 });
}
function money2(n) { return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
function pct(part, whole) { return Math.round((part / whole) * 100); }
