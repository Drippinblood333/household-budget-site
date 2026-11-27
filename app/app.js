// HomeBudget — hash router + views. No network, no storage: all state lives
// in memory for this session. Every control on every page updates the page.
const view = document.getElementById('view');

function incomeTotal() { return sum(BUDGET.income, 'amount'); }
function fixedTotal() { return sum(BUDGET.fixed, 'amount'); }
function plannedTotal() { return sum(BUDGET.variable, 'planned'); }
function actualTotal() { return sum(BUDGET.variable, 'actual'); }
function savingsTotal() { return sum(BUDGET.savings.filter(s => s.monthly > 0), 'monthly'); }
function leftover() { return incomeTotal() - fixedTotal() - actualTotal() - savingsTotal(); }

function card(label, value, sub) {
  return '<div class="card"><div class="card-label">' + label + '</div>' +
    '<div class="card-value">' + value + '</div><div class="card-sub">' + sub + '</div></div>';
}

// Donut of where November money went: fixed, variable, savings, leftover.
function donut() {
  const parts = [
    { label: 'Fixed bills', value: fixedTotal(), color: '#1b5e4b' },
    { label: 'Variable spending', value: actualTotal(), color: '#e8a13c' },
    { label: 'Savings', value: savingsTotal(), color: '#4a90a4' },
    { label: 'Left over', value: leftover(), color: '#c9d6cf' },
  ];
  const total = incomeTotal();
  const R = 70, C = 2 * Math.PI * R;
  let offset = 0, circles = '';
  for (const p of parts) {
    const len = (p.value / total) * C;
    circles += '<circle r="' + R + '" cx="100" cy="100" fill="none" stroke="' + p.color +
      '" stroke-width="34" stroke-dasharray="' + len.toFixed(1) + ' ' + (C - len).toFixed(1) +
      '" stroke-dashoffset="' + (-offset).toFixed(1) + '"/>';
    offset += len;
  }
  const legend = parts.map(p =>
    '<li><span class="dot" style="background:' + p.color + '"></span>' + p.label +
    ' <strong>' + money(p.value) + '</strong> · ' + pct(p.value, total) + '%</li>').join('');
  return '<div class="donut-wrap"><svg viewBox="0 0 200 200" class="donut" role="img" ' +
    'aria-label="Where November income went">' + circles +
    '<text x="100" y="96" text-anchor="middle" class="donut-big">' + money(leftover()) + '</text>' +
    '<text x="100" y="118" text-anchor="middle" class="donut-small">left over</text></svg>' +
    '<ul class="legend">' + legend + '</ul></div>';
}

function trendChart() {
  const max = Math.max.apply(null, BUDGET.trend.map(t => t.total));
  return '<div class="bars">' + BUDGET.trend.map(t =>
    '<div class="bar-col"><div class="bar" style="height:' + Math.round((t.total / max) * 120) +
    'px" title="' + t.month + ': ' + money(t.total) + '"></div>' +
    '<div class="bar-label">' + t.month + '</div></div>').join('') + '</div>' +
    '<p class="hint">Total spending (fixed + variable) each month. November: ' +
    money(5079) + ' — the lowest since September.</p>';
}

function txTable(rows) {
  return '<table class="tx"><thead><tr><th>Date</th><th>Where</th><th>Category</th>' +
    '<th class="num">Amount</th></tr></thead><tbody>' + rows.map(t =>
    '<tr><td>' + t.date + '</td><td>' + t.where + '</td><td>' + t.category +
    '</td><td class="num">' + money2(t.amount) + '</td></tr>').join('') + '</tbody></table>';
}

function renderOverview() {
  view.innerHTML =
    '<h1>November at a glance</h1>' +
    '<p class="lede">Income ' + money(incomeTotal()) + ' · spent ' + money(fixedTotal() + actualTotal()) +
    ' · saved ' + money(savingsTotal()) + ' · <strong>' + money(leftover()) + ' left over</strong>. ' +
    'Everything below is the Rivera household\u2019s real November plan — fictional demo data, but the maths ties out.</p>' +
    '<div class="cards">' +
    card('Take-home income', money(incomeTotal()), 'Maya $3,900 + Tom $2,950') +
    card('Fixed bills', money(fixedTotal()), '54% of income · 6 bills') +
    card('Variable spending', money(actualTotal()), 'Planned ' + money(plannedTotal()) + ' · $11 under plan') +
    card('Saved this month', money(savingsTotal()), 'Emergency $600 · Retirement $450 · Vacation $150') +
    '</div>' +
    '<div class="two-col"><section><h2>Where the money went</h2>' + donut() + '</section>' +
    '<section><h2>Spending trend — 12 months</h2>' + trendChart() + '</section></div>' +
    '<section><h2>Recent transactions</h2>' + txTable(BUDGET.transactions) +
    '<p class="hint">See every category\u2019s full breakdown on the <a href="#/categories">Categories</a> page.</p></section>';
}

let catFilter = 'All';
function renderCategories() {
  const rows = BUDGET.variable.map(c => {
    const diff = c.actual - c.planned;
    const over = diff > 0;
    const barPct = Math.min(100, Math.round((c.actual / Math.max(c.planned, c.actual)) * 100));
    const planPct = Math.min(100, Math.round((c.planned / Math.max(c.planned, c.actual)) * 100));
    return '<div class="cat-row"><div class="cat-head"><strong>' + c.name + '</strong>' +
      '<span>' + money(c.actual) + ' of ' + money(c.planned) + ' planned</span>' +
      '<span class="badge ' + (over ? 'over' : 'under') + '">' + (over ? '+' : '−') + money(Math.abs(diff)) +
      (over ? ' over' : ' under') + '</span></div>' +
      '<div class="track"><div class="fill actual" style="width:' + barPct + '%"></div>' +
      '<div class="plan-mark" style="left:' + planPct + '%" title="Planned ' + money(c.planned) + '"></div></div>' +
      '<p class="hint">' + c.note + '</p></div>';
  }).join('');
  const cats = ['All'].concat(BUDGET.variable.map(c => c.name));
  const buttons = cats.map(c =>
    '<button class="chip' + (c === catFilter ? ' on' : '') + '" data-cat="' + c + '">' + c + '</button>').join('');
  const shown = catFilter === 'All' ? BUDGET.transactions :
    BUDGET.transactions.filter(t => t.category === catFilter);
  view.innerHTML =
    '<h1>Categories — budget vs actual</h1>' +
    '<p class="lede">November variable spending: <strong>' + money(actualTotal()) + '</strong> against a ' +
    money(plannedTotal()) + ' plan — <strong>$11 under</strong>. Groceries ran $32 over (Thanksgiving); ' +
    'dining out came in $32 under and covered it. The tick on each bar marks the plan.</p>' +
    '<div class="cat-list">' + rows + '</div>' +
    '<section><h2>Transactions</h2><p class="hint">Tap a category to filter the list.</p>' +
    '<div class="chips">' + buttons + '</div>' + txTable(shown) +
    (shown.length === 0 ? '<p class="hint">No transactions in this category yet this month.</p>' : '') +
    '</section>';
  view.querySelectorAll('.chip').forEach(b => b.addEventListener('click', () => {
    catFilter = b.getAttribute('data-cat'); renderCategories();
  }));
}

// December planner: edit next month's plan, totals update live.
const plan = {};
BUDGET.variable.forEach(c => { plan[c.name] = c.planned; });
function planTotal() { return Object.values(plan).reduce((t, v) => t + v, 0); }
function renderPlanner() {
  const available = incomeTotal() - fixedTotal() - savingsTotal();
  const total = planTotal();
  const left = available - total;
  const rows = BUDGET.variable.map(c =>
    '<div class="plan-row"><label for="plan-' + c.name + '">' + c.name +
    ' <span class="hint">· spent ' + money(c.actual) + ' in Nov</span></label>' +
    '<div class="plan-input"><span>$</span><input id="plan-' + c.name + '" type="number" min="0" step="5" ' +
    'value="' + plan[c.name] + '" data-cat="' + c.name + '" inputmode="numeric"></div></div>').join('');
  view.innerHTML =
    '<h1>December planner</h1>' +
    '<p class="lede">Set next month\u2019s plan for each variable category. After fixed bills (' +
    money(fixedTotal()) + ') and savings (' + money(savingsTotal()) + '), you have ' +
    '<strong>' + money(available) + '</strong> to share out.</p>' +
    '<div class="plan-grid"><div>' + rows +
    '<button id="reset-plan" class="btn">Reset to November\u2019s plan</button></div>' +
    '<div class="plan-summary card"><div class="card-label">Planned variable spending</div>' +
    '<div class="card-value" id="plan-total">' + money(total) + '</div>' +
    '<div class="card-sub">of ' + money(available) + ' available</div>' +
    '<div class="card-value" id="plan-left" style="color:' + (left >= 0 ? '#1b5e4b' : '#a33b2e') + '">' + money(left) + '</div>' +
    '<div class="card-sub" id="plan-note">' + (left >= 0 ? 'left unallocated — your buffer for surprises' :
      'over budget — trim a category above') + '</div>' +
    '<p class="hint">Fixed bills and savings stay as they are; only the variable plan changes here.</p></div></div>';
  view.querySelectorAll('input[data-cat]').forEach(inp => inp.addEventListener('input', () => {
    const v = Math.max(0, Math.round(Number(inp.value) || 0));
    plan[inp.getAttribute('data-cat')] = v;
    const t = planTotal(), l = available - t;
    view.querySelector('#plan-total').textContent = money(t);
    const leftEl = view.querySelector('#plan-left');
    leftEl.textContent = money(l);
    leftEl.style.color = l >= 0 ? '#1b5e4b' : '#a33b2e';
    view.querySelector('#plan-note').textContent = l >= 0 ?
      'left unallocated — your buffer for surprises' : 'over budget — trim a category above';
  }));
  view.querySelector('#reset-plan').addEventListener('click', () => {
    BUDGET.variable.forEach(c => { plan[c.name] = c.planned; });
    renderPlanner();
  });
}

function renderSavings() {
  const goals = BUDGET.savings.map((s, i) => {
    const p = pct(s.saved, s.goal);
    return '<div class="goal"><div class="cat-head"><strong>' + s.name + '</strong>' +
      '<span>' + money(s.saved) + ' of ' + money(s.goal) + ' · ' + p + '%</span></div>' +
      '<div class="track"><div class="fill save" style="width:' + Math.min(100, p) + '%"></div></div>' +
      '<p class="hint">' + s.note + (s.monthly > 0 ? ' · ' + money(s.monthly) + '/month — about ' +
      Math.ceil((s.goal - s.saved) / s.monthly) + ' months to go at this rate.' : ' · paused for now.') + '</p>' +
      (s.monthly > 0 ? '<button class="btn small" data-goal="' + i + '">Add an extra $50</button>' : '') +
      '</div>';
  }).join('');
  view.innerHTML =
    '<h1>Savings goals</h1>' +
    '<p class="lede">You save <strong>' + money(savingsTotal()) + ' a month</strong> — ' +
    pct(savingsTotal(), incomeTotal()) + '% of take-home pay. Emergency fund first, then the vacation. ' +
    'Tap “Add an extra $50” to see the progress move.</p>' +
    '<div class="goal-list">' + goals + '</div>' +
    '<section><h2>Why this order</h2><p>Three months of essentials in the emergency fund comes before ' +
    'anything fun: a broken furnace in January should be an annoyance, not a credit-card bill. ' +
    'The vacation fund is small and close — it will be done by spring — and the car fund waits ' +
    'until the emergency fund is full.</p></section>';
  view.querySelectorAll('button[data-goal]').forEach(b => b.addEventListener('click', () => {
    BUDGET.savings[Number(b.getAttribute('data-goal'))].saved += 50;
    renderSavings();
  }));
}

let checkedTips = {};
function renderTips() {
  const items = BUDGET.tips.map((t, i) =>
    '<label class="tip"><input type="checkbox" data-tip="' + i + '"' + (checkedTips[i] ? ' checked' : '') + '>' +
    '<span><strong>' + t.title + ' — saves about ' + money(t.save) + '/month</strong><br>' + t.text + '</span></label>').join('');
  const total = BUDGET.tips.reduce((s, t, i) => s + (checkedTips[i] ? t.save : 0), 0);
  const all = BUDGET.tips.reduce((s, t) => s + t.save, 0);
  view.innerHTML =
    '<h1>Five ways to save more</h1>' +
    '<p class="lede">Small, concrete changes — not “stop buying coffee”. Tick the ones you\u2019ll try and ' +
    'watch the monthly saving add up. All five together: <strong>' + money(all) + ' a month</strong>, ' +
    'or ' + money(all * 12) + ' a year.</p>' +
    '<div class="tip-list">' + items + '</div>' +
    '<div class="card plan-summary"><div class="card-label">Your picks save</div>' +
    '<div class="card-value">' + money(total) + ' / month</div>' +
    '<div class="card-sub">' + (total > 0 ? 'That\u2019s ' + money(total * 12) + ' a year — enough to finish the vacation fund early.' :
      'Tick a tip above to start counting.') + '</div></div>';
  view.querySelectorAll('input[data-tip]').forEach(cb => cb.addEventListener('change', () => {
    checkedTips[cb.getAttribute('data-tip')] = cb.checked;
    renderTips();
  }));
}

const routes = {
  '/': renderOverview,
  '/categories': renderCategories,
  '/planner': renderPlanner,
  '/savings': renderSavings,
  '/tips': renderTips,
};
function route() {
  const path = (location.hash || '#/').replace(/^#/, '') || '/';
  document.querySelectorAll('nav a').forEach(a =>
    a.classList.toggle('active', a.getAttribute('href') === '#' + path));
  (routes[path] || renderOverview)();
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);
route();
