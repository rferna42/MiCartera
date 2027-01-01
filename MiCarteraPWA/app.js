(() => {
  const STORAGE_KEY = "micartera_pwa_state_v1";
  const INCOME_COLOR = "#00A878";
  const EXPENSE_COLOR = "#E5484D";
  const WARNING_COLOR = "#F59E0B";
  const ACCENT_COLOR = "#0F766E";

  const CURRENCIES = [
    { code: "EUR", name: "Euro (€)" },
    { code: "USD", name: "Dólar estadounidense ($)" },
    { code: "GBP", name: "Libra esterlina (£)" },
    { code: "MXN", name: "Peso mexicano (MX$)" },
    { code: "ARS", name: "Peso argentino (ARS$)" },
    { code: "COP", name: "Peso colombiano (COP$)" },
    { code: "CLP", name: "Peso chileno (CLP$)" },
    { code: "CHF", name: "Franco suizo (CHF)" }
  ];

  const DEFAULT_CATEGORIES = [
    { id: "c-food", name: "Alimentación", emoji: "🛒", color: "#FF9F0A", kind: "expense" },
    { id: "c-home", name: "Vivienda", emoji: "🏠", color: "#5E5CE6", kind: "expense" },
    { id: "c-car", name: "Transporte", emoji: "🚗", color: "#0A84FF", kind: "expense" },
    { id: "c-dine", name: "Restaurantes", emoji: "🍽️", color: "#FF6B6B", kind: "expense" },
    { id: "c-fun", name: "Ocio", emoji: "🎮", color: "#AF52DE", kind: "expense" },
    { id: "c-health", name: "Salud", emoji: "❤️", color: "#FF2D55", kind: "expense" },
    { id: "c-subs", name: "Suscripciones", emoji: "🔄", color: "#30B0C7", kind: "expense" },
    { id: "c-shop", name: "Compras", emoji: "🛍️", color: "#A2845E", kind: "expense" },
    { id: "c-util", name: "Suministros", emoji: "⚡", color: "#F59E0B", kind: "expense" },
    { id: "c-other-e", name: "Otros gastos", emoji: "•••", color: "#636E72", kind: "expense" },
    { id: "c-salary", name: "Nómina", emoji: "💼", color: "#00B894", kind: "income" },
    { id: "c-free", name: "Freelance", emoji: "💻", color: "#34C759", kind: "income" },
    { id: "c-inv", name: "Inversiones", emoji: "📈", color: "#0A84FF", kind: "both" },
    { id: "c-other-i", name: "Otros ingresos", emoji: "➕", color: "#30B0C7", kind: "income" },
    { id: "c-goals", name: "Metas", emoji: "🎯", color: "#0F766E", kind: "both" },
    { id: "c-debt", name: "Préstamos / Deuda", emoji: "💳", color: "#F43F5E", kind: "expense" }
  ];

  const DEFAULT_BANKS = [
    { id: "bank-a", name: "Banco A", color: "#0D9488" },
    { id: "bank-b", name: "Banco B", color: "#6366F1" }
  ];

  function uid(prefix = "id") {
    return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  }

  function isoDate(monthsAgo, day) {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth() - monthsAgo, Math.min(day, 28), 12, 0, 0).toISOString();
  }

  function daysFromNowISO(days) {
    const d = new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() + days);
    return d.toISOString();
  }

  function buildSeedState() {
    const now = new Date();
    const transactions = [];
    for (let m = 0; m <= 5; m++) {
      transactions.push(
        { id: uid("tx"), title: "Nómina mensual", amount: 2450, type: "income", date: isoDate(m, 1), categoryId: "c-salary", note: "" },
        { id: uid("tx"), title: "Alquiler piso", amount: 850, type: "expense", date: isoDate(m, 2), categoryId: "c-home", note: "" },
        { id: uid("tx"), title: "Supermercado semanal", amount: 94.4 + m * 6, type: "expense", date: isoDate(m, 5), categoryId: "c-food", note: "" },
        { id: uid("tx"), title: "Frutería y mercado", amount: 48.2 + (m % 2) * 8, type: "expense", date: isoDate(m, 14), categoryId: "c-food", note: "" },
        { id: uid("tx"), title: "Luz e Internet", amount: 78.5 + (m === 1 ? 19 : 0), type: "expense", date: isoDate(m, 8), categoryId: "c-util", note: "" },
        { id: uid("tx"), title: "Abono transporte", amount: 38, type: "expense", date: isoDate(m, 6), categoryId: "c-car", note: "" },
        { id: uid("tx"), title: "Cena con amigos", amount: 52 + (m % 3) * 18, type: "expense", date: isoDate(m, 16), categoryId: "c-dine", note: "" },
        { id: uid("tx"), title: "Netflix", amount: 12.99, type: "expense", date: isoDate(m, 10), categoryId: "c-subs", note: "" },
        { id: uid("tx"), title: "Spotify Premium", amount: 10.99, type: "expense", date: isoDate(m, 12), categoryId: "c-subs", note: "" }
      );
    }
    transactions.push(
      { id: uid("tx"), title: "Proyecto freelance", amount: 380, type: "income", date: isoDate(0, 11), categoryId: "c-free", note: "Diseño web" },
      { id: uid("tx"), title: "Gimnasio", amount: 39.9, type: "expense", date: isoDate(0, 4), categoryId: "c-health", note: "" },
      { id: uid("tx"), title: "Cine y palomitas", amount: 24.5, type: "expense", date: isoDate(0, 19), categoryId: "c-fun", note: "" },
      { id: uid("tx"), title: "Compra supermercado", amount: 146.2, type: "expense", date: isoDate(0, 21), categoryId: "c-food", note: "" },
      { id: uid("tx"), title: "Restaurante japonés", amount: 76.0, type: "expense", date: isoDate(0, 22), categoryId: "c-dine", note: "" },
      { id: uid("tx"), title: "Zapatillas deporte", amount: 89.95, type: "expense", date: isoDate(0, 18), categoryId: "c-shop", note: "" }
    );

    const m = now.getMonth() + 1;
    const y = now.getFullYear();
    return {
      currency: "EUR",
      theme: "auto",
      monthStartDay: 1,
      categories: JSON.parse(JSON.stringify(DEFAULT_CATEGORIES)),
      transactions,
      budgets: [
        { id: uid("b"), categoryId: "c-food", limit: 320, threshold: 0.8, month: m, year: y, recurring: true },
        { id: uid("b"), categoryId: "c-dine", limit: 120, threshold: 0.8, month: m, year: y, recurring: true },
        { id: uid("b"), categoryId: "c-fun", limit: 120, threshold: 0.8, month: m, year: y, recurring: true },
        { id: uid("b"), categoryId: "c-car", limit: 90, threshold: 0.8, month: m, year: y, recurring: true },
        { id: uid("b"), categoryId: "c-subs", limit: 60, threshold: 0.8, month: m, year: y, recurring: true },
        { id: uid("b"), categoryId: "c-home", limit: 900, threshold: 0.8, month: m, year: y, recurring: true }
      ],
      goals: [
        {
          id: uid("g"), name: "Fondo de emergencia", target: 6000, current: 3850,
          deadline: daysFromNowISO(240), emoji: "🛡️", color: "#00B894",
          note: "Equivalente a 4 meses de gastos básicos",
          contributions: [
            { id: uid("gc"), amount: 600, date: isoDate(1, 2), note: "Aportación mensual" },
            { id: uid("gc"), amount: 500, date: isoDate(0, 2), note: "Aportación mensual" }
          ]
        },
        {
          id: uid("g"), name: "Viaje a Japón", target: 3200, current: 1450,
          deadline: daysFromNowISO(320), emoji: "✈️", color: "#0A84FF",
          note: "Vuelos y hoteles",
          contributions: [{ id: uid("gc"), amount: 350, date: isoDate(0, 3), note: "Ahorro viaje" }]
        },
        {
          id: uid("g"), name: "Nuevo portátil", target: 1500, current: 1120,
          deadline: daysFromNowISO(120), emoji: "💻", color: "#5E5CE6",
          note: "",
          contributions: [{ id: uid("gc"), amount: 220, date: isoDate(0, 12), note: "Extra freelance" }]
        }
      ],
      recurring: [
        { id: uid("r"), title: "Nómina mensual", amount: 2450, type: "income", frequency: "monthly", nextDue: daysFromNowISO(7), active: true, isSubscription: false, categoryId: "c-salary" },
        { id: uid("r"), title: "Alquiler piso", amount: 850, type: "expense", frequency: "monthly", nextDue: daysFromNowISO(8), active: true, isSubscription: false, categoryId: "c-home" },
        { id: uid("r"), title: "Netflix", amount: 12.99, type: "expense", frequency: "monthly", nextDue: daysFromNowISO(2), active: true, isSubscription: true, categoryId: "c-subs" },
        { id: uid("r"), title: "Spotify Premium", amount: 10.99, type: "expense", frequency: "monthly", nextDue: daysFromNowISO(11), active: true, isSubscription: true, categoryId: "c-subs" },
        { id: uid("r"), title: "iCloud+ 2TB", amount: 9.99, type: "expense", frequency: "monthly", nextDue: daysFromNowISO(15), active: true, isSubscription: true, categoryId: "c-subs" },
        { id: uid("r"), title: "Gimnasio", amount: 39.90, type: "expense", frequency: "monthly", nextDue: daysFromNowISO(10), active: true, isSubscription: true, categoryId: "c-health" }
      ],
      assets: buildDefaultAssets()
    };
  }

  function buildDefaultAssets() {
    return [
      {
        id: "a-pension",
        name: "Plan de pensiones",
        type: "pension",
        emoji: "🏛️",
        color: "#5E5CE6",
        currentValue: 12450,
        initialValue: 10000,
        note: "Actualízalo cada mes con el valor de tu banco",
        history: [
          { id: uid("ah"), date: isoDate(5, 28), value: 11200, note: "Cierre mensual" },
          { id: uid("ah"), date: isoDate(4, 28), value: 11420, note: "" },
          { id: uid("ah"), date: isoDate(3, 28), value: 11680, note: "" },
          { id: uid("ah"), date: isoDate(2, 28), value: 11910, note: "" },
          { id: uid("ah"), date: isoDate(1, 28), value: 12180, note: "" },
          { id: uid("ah"), date: isoDate(0, 27), value: 12450, note: "Valor actual" }
        ]
      },
      {
        id: "a-etf",
        name: "Inversión ETF",
        type: "etf",
        emoji: "📈",
        color: "#00A878",
        currentValue: 8320,
        initialValue: 7000,
        note: "MSCI World / S&P 500",
        history: [
          { id: uid("ah"), date: isoDate(5, 28), value: 7350, note: "Cierre mensual" },
          { id: uid("ah"), date: isoDate(4, 28), value: 7520, note: "" },
          { id: uid("ah"), date: isoDate(3, 28), value: 7740, note: "" },
          { id: uid("ah"), date: isoDate(2, 28), value: 7910, note: "" },
          { id: uid("ah"), date: isoDate(1, 28), value: 8100, note: "" },
          { id: uid("ah"), date: isoDate(0, 27), value: 8320, note: "Valor actual" }
        ]
      }
    ];
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return buildSeedState();
  }

  let state = loadState();
  if (!Number.isInteger(state.monthStartDay) || state.monthStartDay < 1 || state.monthStartDay > 28) {
    state.monthStartDay = 1;
  }
  if (!Array.isArray(state.assets)) {
    state.assets = buildDefaultAssets();
  }
  if (!Array.isArray(state.banks) || !state.banks.length) {
    state.banks = JSON.parse(JSON.stringify(DEFAULT_BANKS));
  }
  if (Array.isArray(state.categories)) {
    if (!state.categories.some((c) => c.id === "c-debt")) {
      state.categories.push({ id: "c-debt", name: "Préstamos / Deuda", emoji: "💳", color: "#F43F5E", kind: "expense" });
    }
    const invCat = state.categories.find((c) => c.id === "c-inv");
    if (invCat && invCat.kind !== "both") invCat.kind = "both";
  }

  function bankById(id) {
    const list = Array.isArray(state.banks) && state.banks.length ? state.banks : DEFAULT_BANKS;
    return list.find((b) => b.id === id) || list[0];
  }

  function getMonthStartDay() {
    const d = Number(state.monthStartDay);
    return Number.isInteger(d) && d >= 1 && d <= 28 ? d : 1;
  }

  function cycleDateFor(date, startDay = getMonthStartDay()) {
    const d = new Date(date);
    if (startDay > 1 && d.getDate() >= startDay) {
      return new Date(d.getFullYear(), d.getMonth() + 1, 1);
    }
    return new Date(d.getFullYear(), d.getMonth(), 1);
  }

  function currentCycleDate() {
    return cycleDateFor(new Date(), getMonthStartDay());
  }

  function cycleBounds(refDate, startDay = getMonthStartDay()) {
    const y = refDate.getFullYear();
    const m = refDate.getMonth();
    if (startDay === 1) {
      return {
        start: new Date(y, m, 1, 0, 0, 0, 0),
        end: new Date(y, m + 1, 0, 23, 59, 59, 999)
      };
    }
    return {
      start: new Date(y, m - 1, startDay, 0, 0, 0, 0),
      end: new Date(y, m, startDay - 1, 23, 59, 59, 999)
    };
  }

  function cycleRangeLabel(refDate, startDay = getMonthStartDay()) {
    if (startDay === 1) return "";
    const { start, end } = cycleBounds(refDate, startDay);
    const fmtDay = (dt) => dt.toLocaleDateString("es-ES", { day: "numeric", month: "short" }).replace(".", "");
    return `${fmtDay(start)} – ${fmtDay(end)}`;
  }

  let currentTab = "dashboard";
  let selectedMonth = currentCycleDate();
  let selectedSliceId = null;
  let selectedGoalId = null;
  let selectedAssetId = null;
  let txSearch = "";
  let txTypeFilter = "all";
  let txCatFilter = "all";
  let activeModalSave = null;
  let deferredInstallPrompt = null;

  function applyTheme() {
    const root = document.documentElement;
    if (state.theme === "dark" || state.theme === "light") {
      root.setAttribute("data-theme", state.theme);
    } else {
      root.removeAttribute("data-theme");
    }
  }

  let cloudUser = null;
  let cloudSyncTimer = null;
  let cloudApplyingRemote = false;

  function normalizeState(obj) {
    if (!obj || typeof obj !== "object") return buildSeedState();
    const s = obj;
    if (!s.currency) s.currency = "EUR";
    if (!s.theme) s.theme = "auto";
    if (!Number.isInteger(s.monthStartDay) || s.monthStartDay < 1 || s.monthStartDay > 28) s.monthStartDay = 1;
    if (!Array.isArray(s.categories) || !s.categories.length) {
      s.categories = JSON.parse(JSON.stringify(DEFAULT_CATEGORIES));
    } else {
      if (!s.categories.some((c) => c.id === "c-goals")) {
        s.categories.push({ id: "c-goals", name: "Metas", emoji: "🎯", color: "#0F766E", kind: "both" });
      }
      if (!s.categories.some((c) => c.id === "c-debt")) {
        s.categories.push({ id: "c-debt", name: "Préstamos / Deuda", emoji: "💳", color: "#F43F5E", kind: "expense" });
      }
      const invCat = s.categories.find((c) => c.id === "c-inv");
      if (invCat && invCat.kind !== "both") invCat.kind = "both";
    }
    if (!Array.isArray(s.transactions)) s.transactions = [];
    if (!Array.isArray(s.budgets)) s.budgets = [];
    if (!Array.isArray(s.goals)) s.goals = [];
    if (!Array.isArray(s.recurring)) s.recurring = [];
    if (!Array.isArray(s.assets)) s.assets = buildDefaultAssets();
    if (!s.savingsAccount || typeof s.savingsAccount !== "object") {
      s.savingsAccount = { name: "Cuenta de ahorro", initialBalance: 0 };
    }
    if (!s.healthConfig || typeof s.healthConfig !== "object") {
      s.healthConfig = {};
    }
    if (!s.userProfile || typeof s.userProfile !== "object") {
      s.userProfile = { name: "", avatarDataUrl: "" };
    }
    if (!Array.isArray(s.banks) || !s.banks.length) {
      s.banks = JSON.parse(JSON.stringify(DEFAULT_BANKS));
    }
    return s;
  }

  function scheduleCloudSave() {
    if (!cloudUser || !window.MiCarteraCloud || !window.MiCarteraCloud.isReady()) return;
    if (cloudApplyingRemote) return;
    clearTimeout(cloudSyncTimer);
    cloudSyncTimer = setTimeout(() => {
      window.MiCarteraCloud.saveState(cloudUser.uid, state).catch((err) => {
        console.warn("Cloud save failed:", err);
      });
    }, 450);
  }

  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
    scheduleCloudSave();
  }

  function fmt(amount, showSign = false) {
    const abs = Math.abs(amount);
    const formatted = new Intl.NumberFormat("es-ES", {
      style: "currency",
      currency: state.currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(abs);
    if (showSign) {
      if (amount > 0.004) return `+${formatted}`;
      if (amount < -0.004) return `-${formatted}`;
    }
    return amount < -0.004 ? `-${formatted}` : formatted;
  }

  function fmtCompact(amount) {
    return new Intl.NumberFormat("es-ES", {
      style: "currency",
      currency: state.currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: Math.abs(amount) >= 100 ? 0 : 2
    }).format(amount);
  }

  function parseAmt(str) {
    if (!str) return NaN;
    const cleaned = String(str).trim().replace(/\s/g, "").replace(",", ".");
    const num = parseFloat(cleaned);
    return Number.isFinite(num) ? num : NaN;
  }

  function catById(id) {
    return state.categories.find((c) => c.id === id) || { id: "none", name: "Sin categoría", emoji: "🏷️", color: "#636E72", kind: "both" };
  }

  function monthLabel(d) {
    const str = d.toLocaleDateString("es-ES", { month: "long", year: "numeric" });
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  function shortMonth(d) {
    const str = d.toLocaleDateString("es-ES", { month: "short" }).replace(".", "");
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  function isSameMonth(iso, refDate) {
    const d = new Date(iso);
    const { start, end } = cycleBounds(refDate, getMonthStartDay());
    return d >= start && d <= end;
  }

  function daysFromToday(iso) {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const target = new Date(iso);
    target.setHours(0, 0, 0, 0);
    return Math.round((target - now) / 86400000);
  }

  function monthlyFactor(freq) {
    return { weekly: 52 / 12, biweekly: 26 / 12, monthly: 1, quarterly: 1 / 3, yearly: 1 / 12 }[freq] || 1;
  }

  function freqLabel(freq) {
    return { weekly: "Semanal", biweekly: "Quincenal", monthly: "Mensual", quarterly: "Trimestral", yearly: "Anual" }[freq] || "Mensual";
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  }

  function showToast(msg) {
    const t = document.getElementById("toast");
    t.textContent = msg;
    t.classList.remove("hidden");
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => t.classList.add("hidden"), 2400);
  }

  function monthSelectorHtml() {
    const now = new Date();
    const isNow = selectedMonth.getMonth() === now.getMonth() && selectedMonth.getFullYear() === now.getFullYear();
    return `
      <div class="month-bar">
        <button data-month-delta="-1" class="circle-btn" aria-label="Mes anterior">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="15 18 9 12 15 6"/></svg>
        </button>
        <div style="text-align:center;">
          <div style="font-size:15px; font-weight:700;">${monthLabel(selectedMonth)}</div>
          ${!isNow ? `<button data-month-reset="1" class="link-btn">Volver a este mes</button>` : ""}
        </div>
        <button data-month-delta="1" class="circle-btn" aria-label="Mes siguiente">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="9 18 15 12 9 6"/></svg>
        </button>
      </div>
    `;
  }

  function categoryBadge(cat) {
    return `<div class="badge" style="background:${cat.color}26; color:${cat.color}">${escapeHtml(cat.emoji)}</div>`;
  }

  function renderDonutSVG(slices, totalExpenses) {
    if (!slices.length) {
      return `<div style="padding:20px 0; text-align:center; font-size:13px; color:var(--muted);">Sin gastos registrados en este mes.</div>`;
    }
    const size = 186, cx = 93, cy = 93, r = 70, stroke = 20;
    const circ = 2 * Math.PI * r;
    let offset = 0;
    const selected = slices.find((s) => s.id === selectedSliceId) || null;

    const arcs = slices.map((s) => {
      const dash = Math.max(2, s.pct * circ - 2.5);
      const gap = Math.max(0, circ - dash);
      const active = !selected || selected.id === s.id;
      const el = `<circle data-slice="${s.id}" cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${s.color}" stroke-width="${stroke}" stroke-dasharray="${dash} ${gap}" stroke-dashoffset="${-offset}" transform="rotate(-90 ${cx} ${cy})" style="cursor:pointer; opacity:${active ? 1 : 0.3}; transition:opacity .2s" />`;
      offset += s.pct * circ;
      return el;
    }).join("");

    const centerTop = selected ? escapeHtml(selected.name) : "Total gastos";
    const centerAmt = selected ? fmtCompact(selected.total) : fmtCompact(totalExpenses);
    const centerSub = selected ? `${Math.round(selected.pct * 100)}%` : `${slices.length} cat.`;

    return `
      <div style="position:relative; display:flex; align-items:center; justify-content:center; margin:4px 0 8px;">
        <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">${arcs}</svg>
        <div style="position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; pointer-events:none; padding:0 36px;">
          <span style="font-size:12px; color:var(--muted);" class="truncate">${centerTop}</span>
          <span style="font-size:19px; font-weight:800;" class="tabular">${centerAmt}</span>
          <span style="font-size:12px; font-weight:600; color:${selected ? selected.color : "var(--muted)"}">${centerSub}</span>
        </div>
      </div>
      <div style="display:flex; flex-direction:column; gap:4px;">
        ${slices.slice(0, 6).map((s) => {
          const isSel = selectedSliceId === s.id;
          return `
            <button data-slice="${s.id}" class="row-btn" style="padding:6px 8px; background:${isSel ? s.color + "1A" : "transparent"}">
              <span style="width:10px; height:10px; border-radius:50%; background:${s.color}; flex-shrink:0;"></span>
              <span style="font-size:13px; font-weight:500; flex:1;" class="truncate">${escapeHtml(s.name)}</span>
              <span style="font-size:12px; color:var(--muted); width:36px; text-align:right;" class="tabular">${Math.round(s.pct * 100)}%</span>
              <span style="font-size:13px; font-weight:700;" class="tabular">${fmt(s.total)}</span>
            </button>
          `;
        }).join("")}
      </div>
    `;
  }

  function renderBarChartSVG() {
    const points = [];
    for (let off = -5; off <= 0; off++) {
      const d = new Date(selectedMonth.getFullYear(), selectedMonth.getMonth() + off, 1);
      const txs = state.transactions.filter((t) => isSameMonth(t.date, d));
      const inc = txs.filter((t) => t.type === "income").reduce((a, b) => a + b.amount, 0);
      const exp = txs.filter((t) => t.type === "expense").reduce((a, b) => a + b.amount, 0);
      points.push({ label: shortMonth(d), inc, exp });
    }
    const maxVal = Math.max(100, ...points.flatMap((p) => [p.inc, p.exp]));
    const baseY = 122, topY = 12, plotH = baseY - topY, w = 340, colW = w / 6;

    const bars = points.map((p, i) => {
      const cx = i * colW + colW / 2;
      const incH = (p.inc / maxVal) * plotH;
      const expH = (p.exp / maxVal) * plotH;
      return `
        <rect x="${cx - 12}" y="${baseY - incH}" width="10" height="${Math.max(2, incH)}" rx="3" fill="${INCOME_COLOR}"><title>${p.label} Ingresos: ${fmt(p.inc)}</title></rect>
        <rect x="${cx + 2}" y="${baseY - expH}" width="10" height="${Math.max(2, expH)}" rx="3" fill="${EXPENSE_COLOR}"><title>${p.label} Gastos: ${fmt(p.exp)}</title></rect>
        <text x="${cx}" y="140" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.65">${p.label}</text>
      `;
    }).join("");

    const gridLines = [0, 0.5, 1].map((frac) => {
      const y = baseY - frac * plotH;
      return `<line x1="0" y1="${y}" x2="${w}" y2="${y}" stroke="currentColor" stroke-opacity="0.1" stroke-dasharray="3 3" />`;
    }).join("");

    return `
      <div style="display:flex; align-items:center; gap:14px; font-size:12px; color:var(--muted); margin-bottom:8px;">
        <span style="display:flex; align-items:center; gap:6px;"><span style="width:10px; height:10px; border-radius:2px; background:${INCOME_COLOR};"></span>Ingresos</span>
        <span style="display:flex; align-items:center; gap:6px;"><span style="width:10px; height:10px; border-radius:2px; background:${EXPENSE_COLOR};"></span>Gastos</span>
        <span style="margin-left:auto;" class="tabular">Máx ${fmtCompact(maxVal)}</span>
      </div>
      <svg viewBox="0 0 ${w} 148" style="width:100%; height:auto; overflow:visible;">${gridLines}${bars}</svg>
    `;
  }

  const EDIT_ICON_SVG = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 1 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>`;
  const TRASH_ICON_SVG = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>`;

  function swipeWrapHtml(contentHtml, editAttrs, deleteAttrs, isCard = false) {
    return `
      <div class="swipe-wrap${isCard ? " card-wrap" : ""}">
        <div class="swipe-actions">
          <button type="button" class="swipe-action swipe-edit" ${editAttrs} aria-label="Editar">
            ${EDIT_ICON_SVG}<span>Editar</span>
          </button>
          <button type="button" class="swipe-action swipe-delete" ${deleteAttrs} aria-label="Eliminar">
            ${TRASH_ICON_SVG}<span>Eliminar</span>
          </button>
        </div>
        <div class="swipe-content">
          ${contentHtml}
        </div>
      </div>
    `;
  }

  function txSignedCashflow(t) {
    if (t.type === "income") return Number(t.amount) || 0;
    if (t.type === "expense") return -(Number(t.amount) || 0);
    return 0;
  }

  function txRowHtml(t) {
    const dateStr = new Date(t.date).toLocaleDateString("es-ES", { day: "numeric", month: "short" });
    if (t.type === "transfer") {
      const fromB = bankById(t.fromBankId || t.bankId);
      const toB = bankById(t.toBankId || t.bankId);
      const inner = `
        <button data-edit-tx="${t.id}" class="row-btn">
          <div class="badge" style="background:rgba(99,102,241,0.16); color:#6366F1; font-weight:800;">⇄</div>
          <div style="flex:1; min-width:0;">
            <div style="font-size:14px; font-weight:600;" class="truncate">${escapeHtml(t.title || `Traspaso: ${fromB.name} → ${toB.name}`)}</div>
            <div style="font-size:12px; color:var(--muted);" class="truncate">${escapeHtml(fromB.name)} → ${escapeHtml(toB.name)} · ${dateStr}</div>
          </div>
          <div style="font-size:14px; font-weight:700; color:#6366F1; flex-shrink:0;" class="tabular">${fmt(t.amount, false)}</div>
        </button>
      `;
      return swipeWrapHtml(inner, `data-edit-tx="${t.id}"`, `data-delete-tx="${t.id}"`, false);
    }
    const cat = catById(t.categoryId);
    const signed = txSignedCashflow(t);
    const inner = `
      <button data-edit-tx="${t.id}" class="row-btn">
        ${categoryBadge(cat)}
        <div style="flex:1; min-width:0;">
          <div style="font-size:14px; font-weight:600;" class="truncate">${escapeHtml(t.title)}</div>
          <div style="font-size:12px; color:var(--muted);" class="truncate">${escapeHtml(cat.name)}${state.banks && state.banks.length > 1 ? ` · ${escapeHtml(bankById(t.bankId).name)}` : ""} · ${dateStr}</div>
        </div>
        <div style="font-size:14px; font-weight:700; color:${t.type === "income" ? INCOME_COLOR : "var(--text)"}; flex-shrink:0;" class="tabular">${fmt(signed, true)}</div>
      </button>
    `;
    return swipeWrapHtml(inner, `data-edit-tx="${t.id}"`, `data-delete-tx="${t.id}"`, false);
  }

  function getProfileDisplay() {
    const profile = state.userProfile && typeof state.userProfile === "object" ? state.userProfile : {};
    let name = String(profile.name || "").trim();
    if (!name && cloudUser && cloudUser.email) {
      const prefix = cloudUser.email.split("@")[0].replace(/[._-]+/g, " ").trim();
      if (prefix) name = prefix.charAt(0).toUpperCase() + prefix.slice(1);
    }
    const avatar = String(profile.avatarDataUrl || "");
    const initial = name ? name.charAt(0).toUpperCase() : "👤";
    return { name, avatar, initial };
  }

  function avatarCircleHtml(size = 44) {
    const { avatar, initial, name } = getProfileDisplay();
    if (avatar) {
      return `<img src="${avatar}" alt="${escapeHtml(name || "Perfil")}" style="width:${size}px; height:${size}px; border-radius:50%; object-fit:cover; border:2px solid var(--border); flex-shrink:0; display:block;" />`;
    }
    return `<div style="width:${size}px; height:${size}px; border-radius:50%; background:linear-gradient(135deg,#14b8a6,#0f766e); color:#fff; display:flex; align-items:center; justify-content:center; font-size:${Math.round(size * 0.44)}px; font-weight:800; flex-shrink:0; border:2px solid var(--card); box-shadow:0 2px 8px rgba(13,148,136,0.22);">${escapeHtml(initial)}</div>`;
  }

  function greetingBannerHtml() {
    const { name } = getProfileDisplay();
    const hour = new Date().getHours();
    const timeWord = hour >= 6 && hour < 13 ? "Buenos días" : (hour >= 13 && hour < 21 ? "Hola" : "Buenas noches");
    const headline = name ? `¡${timeWord}, ${escapeHtml(name)}!` : `¡${timeWord}!`;
    return `
      <header class="resumen-header">
        <button type="button" data-open-settings="1" style="flex:1; min-width:0; border:0; background:transparent; color:inherit; padding:0; display:flex; align-items:center; gap:12px; text-align:left; cursor:pointer;">
          ${avatarCircleHtml(46)}
          <div style="flex:1; min-width:0;">
            <div class="resumen-header-brand">
              <img src="./icons/icon-192.png?v=19" alt="" style="width:14px; height:14px; border-radius:4px; display:block;" />
              <span>MiCartera</span>
            </div>
            <div style="font-size:19px; font-weight:800; letter-spacing:-0.02em; line-height:1.18; margin-top:1px;" class="truncate">${headline}</div>
          </div>
        </button>
        <div style="display:flex; align-items:center; gap:8px; flex-shrink:0;">
          <button type="button" data-quick-add="1" class="circle-btn" aria-label="Añadir gasto" title="Añadir gasto" style="background:var(--accent); color:#fff; border-color:transparent;">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          </button>
          <button type="button" data-open-settings="1" class="circle-btn" aria-label="Ajustes" title="Ajustes">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
          </button>
        </div>
      </header>
    `;
  }

  function compressAvatarFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("read error"));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error("img error"));
        img.onload = () => {
          const size = 160;
          const canvas = document.createElement("canvas");
          canvas.width = size;
          canvas.height = size;
          const ctx = canvas.getContext("2d");
          const minSide = Math.min(img.width, img.height);
          const sx = (img.width - minSide) / 2;
          const sy = (img.height - minSide) / 2;
          ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
          resolve(canvas.toDataURL("image/jpeg", 0.82));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function sortTransactionsDesc(list) {
    const orderMap = new Map();
    (state.transactions || []).forEach((tx, idx) => orderMap.set(tx.id, idx));
    return list.slice().sort((a, b) => {
      const dateDiff = new Date(b.date).getTime() - new Date(a.date).getTime();
      if (dateDiff !== 0) return dateDiff;
      const ca = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const cb = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      if (cb !== ca) return cb - ca;
      return (orderMap.get(b.id) ?? -1) - (orderMap.get(a.id) ?? -1);
    });
  }

  function renderDashboard() {
    const monthTxs = sortTransactionsDesc(
      state.transactions.filter((t) => isSameMonth(t.date, selectedMonth))
    );
    const inc = monthTxs.filter((t) => t.type === "income").reduce((a, b) => a + b.amount, 0);
    const exp = monthTxs.filter((t) => t.type === "expense").reduce((a, b) => a + b.amount, 0);
    const net = inc - exp;
    const totalAll = state.transactions.reduce((a, b) => a + txSignedCashflow(b), 0);
    const savingsRate = inc > 0 ? Math.max(0, Math.round(((inc - exp) / inc) * 100)) : 0;

    const grouped = {};
    monthTxs.filter((t) => t.type === "expense").forEach((t) => {
      const cat = catById(t.categoryId);
      if (!grouped[cat.id]) grouped[cat.id] = { ...cat, total: 0 };
      grouped[cat.id].total += t.amount;
    });
    const slices = Object.values(grouped).sort((a, b) => b.total - a.total)
      .map((s) => ({ ...s, pct: exp > 0 ? s.total / exp : 0 }));

    const alerts = state.budgets.map((b) => {
      const spent = monthTxs.filter((t) => t.type === "expense" && t.categoryId === b.categoryId).reduce((a, x) => a + x.amount, 0);
      return { b, spent, ratio: b.limit > 0 ? spent / b.limit : 0, cat: catById(b.categoryId) };
    }).filter((x) => x.ratio >= x.b.threshold).sort((a, b) => b.ratio - a.ratio);

    const upcoming = state.recurring.filter((r) => r.active && r.type === "expense")
      .sort((a, b) => new Date(a.nextDue) - new Date(b.nextDue)).slice(0, 3);

    // Bento tiles data
    const goalsTotalTarget = (state.goals || []).reduce((a, g) => a + (Number(g.target) || 0), 0);
    const goalsTotalSaved = (state.goals || []).reduce((a, g) => a + (Number(g.current) || 0), 0);
    const goalsPct = goalsTotalTarget > 0 ? Math.min(100, Math.round((goalsTotalSaved / goalsTotalTarget) * 100)) : 0;
    const gRadius = 18;
    const gCirc = 2 * Math.PI * gRadius;

    const totalBudgetLimit = (state.budgets || []).reduce((a, b) => a + (Number(b.limit) || 0), 0);
    const totalBudgetSpent = (state.budgets || []).reduce((a, b) => {
      const s = monthTxs.filter((t) => t.type === "expense" && t.categoryId === b.categoryId).reduce((acc, x) => acc + x.amount, 0);
      return a + s;
    }, 0);
    const budgetPct = totalBudgetLimit > 0 ? Math.min(100, Math.round((totalBudgetSpent / totalBudgetLimit) * 100)) : 0;

    // Patrimonio summary & mini sparkline
    const assets = state.assets || [];
    const totalInvested = assets.reduce((s, a) => s + (Number(a.currentValue) || 0), 0);
    const totalInvInit = assets.reduce((s, a) => s + (Number(a.initialValue) || 0), 0);
    const savingsAcc = state.savingsAccount || { name: "Cuenta de ahorro", initialBalance: 0 };
    const netWorth = totalInvested + (Number(savingsAcc.initialBalance) || 0) + totalAll;
    const invGainPct = totalInvInit > 0 ? (((totalInvested - totalInvInit) / totalInvInit) * 100) : 0;

    const sparkByMonth = {};
    assets.forEach((a) => {
      (a.history || []).forEach((h) => {
        const k = String(h.date || "").slice(0, 7);
        if (!k) return;
        sparkByMonth[k] = (sparkByMonth[k] || 0) + (Number(h.value) || 0);
      });
    });
    const sparkKeys = Object.keys(sparkByMonth).sort().slice(-6);
    let sparkSvg = "";
    if (sparkKeys.length >= 2) {
      const vals = sparkKeys.map((k) => sparkByMonth[k]);
      const mn = Math.min(...vals);
      const mx = Math.max(...vals);
      const sp = Math.max(mx - mn, mx * 0.08, 1);
      const sw = 128, sh = 44;
      const pts = vals.map((v, i) => {
        const x = 6 + (i / (vals.length - 1)) * (sw - 12);
        const y = sh - 6 - ((v - mn) / sp) * (sh - 14);
        return { x, y };
      });
      const dLine = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
      const dArea = `${dLine} L${pts[pts.length - 1].x.toFixed(1)},${sh - 2} L${pts[0].x.toFixed(1)},${sh - 2} Z`;
      sparkSvg = `
        <svg width="${sw}" height="${sh}" viewBox="0 0 ${sw} ${sh}" style="flex-shrink:0; overflow:visible;">
          <defs>
            <linearGradient id="bentoSparkGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="${INCOME_COLOR}" stop-opacity="0.32" />
              <stop offset="100%" stop-color="${INCOME_COLOR}" stop-opacity="0.02" />
            </linearGradient>
          </defs>
          <path d="${dArea}" fill="url(#bentoSparkGrad)" />
          <path d="${dLine}" fill="none" stroke="${INCOME_COLOR}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
          ${pts.map((p, i) => i === pts.length - 1 ? `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="3.5" fill="${INCOME_COLOR}" stroke="var(--card)" stroke-width="1.5" />` : "").join("")}
        </svg>
      `;
    }

    return `
      ${greetingBannerHtml()}

      ${monthSelectorHtml()}

      <!-- Bento Hero Card -->
      <div class="hero-card">
        <div class="hero-top">
          <div>
            <div class="hero-label">Balance del mes</div>
            <div class="hero-balance tabular">${fmt(net, true)}</div>
            <div style="font-size:12px; opacity:.86; margin-top:2px;">
              Acumulado: <strong class="tabular">${fmt(totalAll)}</strong>
            </div>
          </div>
          ${inc > 0 ? `<div class="savings-pill">Ahorro<strong>${savingsRate}%</strong></div>` : ""}
        </div>
        ${(() => {
          const banks = Array.isArray(state.banks) && state.banks.length ? state.banks : DEFAULT_BANKS;
          const bankTotals = banks.map((b) => {
            const val = monthTxs.reduce((sum, t) => {
              const amt = Number(t.amount) || 0;
              if (t.type === "transfer") {
                const fromId = bankById(t.fromBankId || t.bankId).id;
                const toId = bankById(t.toBankId || t.bankId).id;
                if (fromId === b.id) sum -= amt;
                if (toId === b.id) sum += amt;
                return sum;
              }
              if (bankById(t.bankId).id === b.id) {
                return sum + (t.type === "income" ? amt : -amt);
              }
              return sum;
            }, 0);
            return { ...b, net: val };
          });
          const posSum = bankTotals.reduce((s, b) => s + Math.max(0, b.net), 0);
          return `
            <div style="position:relative; z-index:1; display:flex; flex-direction:column; gap:8px; padding-top:8px; border-top:1px solid rgba(255,255,255,0.18);">
              <div style="display:grid; grid-template-columns:repeat(${Math.min(bankTotals.length, 3)}, minmax(0, 1fr)); gap:8px;">
                ${bankTotals.map((b) => `
                  <button type="button" data-open-banks="1" style="border:1px solid rgba(255,255,255,0.2); background:rgba(255,255,255,0.14); color:#fff; border-radius:12px; padding:7px 9px; text-align:left; cursor:pointer; min-width:0;">
                    <div style="display:flex; align-items:center; gap:5px; font-size:11px; opacity:.88;">
                      <span style="width:7px; height:7px; border-radius:50%; background:${b.color}; flex-shrink:0; border:1px solid rgba(255,255,255,0.6);"></span>
                      <span class="truncate">${escapeHtml(b.name)}</span>
                    </div>
                    <div class="tabular truncate" style="font-size:13px; font-weight:800; margin-top:2px;">${fmt(b.net, true)}</div>
                  </button>
                `).join("")}
              </div>
              ${posSum > 0 && bankTotals.length > 1 ? `
                <div style="display:flex; height:5px; border-radius:999px; overflow:hidden; background:rgba(255,255,255,0.18); gap:2px;">
                  ${bankTotals.filter((b) => b.net > 0).map((b) => `
                    <div style="flex:${(b.net / posSum).toFixed(4)}; background:${b.color}; border-radius:999px;"></div>
                  `).join("")}
                </div>
              ` : ""}
            </div>
          `;
        })()}
        <div class="hero-actions">
          <button type="button" data-quick-add="1" class="hero-chip">+ Añadir</button>
          <button type="button" data-quick-transfer="1" class="hero-chip">⇄ Traspaso</button>
          <button type="button" data-goto="salud" class="hero-chip">💚 Salud</button>
          <button type="button" data-goto="goals" class="hero-chip">🎯 Metas</button>
          <button type="button" data-goto="patrimonio" class="hero-chip">📈 Patrim.</button>
        </div>
      </div>

      <!-- Bento Dual Tiles: Metas (Lavender) & Presupuestos (Peach) -->
      <div class="bento-grid">
        <button type="button" data-goto="goals" class="bento-tile bento-lavender">
          <div style="display:flex; align-items:center; gap:6px; font-size:13px; font-weight:700; color:var(--bento-lavender-accent);">
            <span>🎯</span><span>Metas</span>
          </div>
          <div style="display:flex; align-items:center; justify-content:space-between; gap:8px;">
            <span class="tabular" style="font-size:24px; font-weight:800; line-height:1;">${goalsPct}%</span>
            <svg width="44" height="44" viewBox="0 0 44 44" style="flex-shrink:0;">
              <circle cx="22" cy="22" r="${gRadius}" fill="none" stroke="var(--bento-lavender-accent)" stroke-opacity="0.2" stroke-width="5"/>
              <circle cx="22" cy="22" r="${gRadius}" fill="none" stroke="var(--bento-lavender-accent)" stroke-width="5" stroke-linecap="round"
                stroke-dasharray="${(goalsPct / 100) * gCirc} ${gCirc}" transform="rotate(-90 22 22)"/>
            </svg>
          </div>
          <div style="font-size:11.5px; color:var(--muted);" class="truncate">
            ${(state.goals || []).length ? `${fmtCompact(goalsTotalSaved)} ahorrados` : "Crea tu primera meta"}
          </div>
        </button>

        <button type="button" data-goto="budgets" class="bento-tile bento-peach">
          <div style="display:flex; align-items:center; gap:6px; font-size:13px; font-weight:700; color:var(--bento-peach-accent);">
            <span>🎚️</span><span>Presup.</span>
          </div>
          <div class="tabular" style="font-size:24px; font-weight:800; line-height:1;">${budgetPct}%</div>
          <div class="progress-track" style="height:7px; border:0; background:rgba(245,158,11,0.18);">
            <div class="progress-fill" style="width:${budgetPct}%; background:${budgetPct >= 100 ? EXPENSE_COLOR : "var(--bento-peach-accent)"}"></div>
          </div>
          <div style="font-size:11.5px; color:var(--muted);" class="truncate">
            ${totalBudgetLimit > 0 ? `${fmtCompact(totalBudgetSpent)} de ${fmtCompact(totalBudgetLimit)}` : "Sin límites definidos"}
          </div>
        </button>
      </div>

      <!-- Bento Pills: Ingresos (Mint) & Gastos (Coral) -->
      <div class="bento-grid">
        <button type="button" data-goto="transactions" class="bento-pill bento-mint">
          <div style="min-width:0;">
            <div style="font-size:11.5px; color:var(--muted); font-weight:600;">Ingresos</div>
            <div class="tabular truncate" style="font-size:14.5px; font-weight:800; color:${INCOME_COLOR}; margin-top:1px;">+${fmtCompact(inc)}</div>
          </div>
          <span class="bento-arrow" style="background:rgba(0,168,120,0.16); color:${INCOME_COLOR};">↑</span>
        </button>

        <button type="button" data-goto="transactions" class="bento-pill bento-coral">
          <div style="min-width:0;">
            <div style="font-size:11.5px; color:var(--muted); font-weight:600;">Gastos</div>
            <div class="tabular truncate" style="font-size:14.5px; font-weight:800; color:${EXPENSE_COLOR}; margin-top:1px;">-${fmtCompact(exp)}</div>
          </div>
          <span class="bento-arrow" style="background:rgba(244,63,94,0.15); color:${EXPENSE_COLOR};">↓</span>
        </button>
      </div>

      ${alerts.length ? `
        <div class="card">
          <div class="card-title-row">
            <h2 class="card-title" style="color:${WARNING_COLOR}">🔔 Alertas de presupuesto</h2>
            <button data-goto="budgets" class="link-btn">Ver todos</button>
          </div>
          <div style="display:flex; flex-direction:column; gap:10px;">
            ${alerts.slice(0, 3).map((a) => {
              const over = a.ratio >= 1;
              const color = over ? EXPENSE_COLOR : WARNING_COLOR;
              return `
                <div>
                  <div style="display:flex; justify-content:space-between; font-size:13px; margin-bottom:4px;">
                    <span style="font-weight:600;">${escapeHtml(a.cat.name)}</span>
                    <span class="tabular" style="font-weight:700; color:${color}">${fmtCompact(a.spent)} / ${fmtCompact(a.b.limit)}</span>
                  </div>
                  <div class="progress-track"><div class="progress-fill" style="width:${Math.min(100, a.ratio * 100)}%; background:${color}"></div></div>
                </div>
              `;
            }).join("")}
          </div>
        </div>
      ` : ""}

      <div class="card">
        <div class="card-title-row">
          <h2 class="card-title">Gastos por categoría</h2>
          ${selectedSliceId ? `<button data-clear-slice="1" class="link-btn">Ver total</button>` : `<span style="font-size:12px; color:var(--muted);">Toca un sector</span>`}
        </div>
        ${renderDonutSVG(slices, exp)}
      </div>

      <div class="card">
        <div class="card-title-row"><h2 class="card-title">Ingresos vs Gastos (6 meses)</h2></div>
        ${renderBarChartSVG()}
      </div>

      ${upcoming.length ? `
        <div class="card">
          <div class="card-title-row">
            <h2 class="card-title">Próximos pagos fijos</h2>
            <button data-goto="recurring" class="link-btn">Ver todos</button>
          </div>
          <div class="divide-y">
            ${upcoming.map((r) => {
              const cat = catById(r.categoryId);
              const d = daysFromToday(r.nextDue);
              const due = d === 0 ? "Hoy" : d === 1 ? "Mañana" : d > 0 ? `En ${d} días` : "Pendiente";
              return `
                <div style="display:flex; align-items:center; gap:10px; padding:8px 0;">
                  ${categoryBadge(cat)}
                  <div style="flex:1; min-width:0;">
                    <div style="font-size:14px; font-weight:600;" class="truncate">${escapeHtml(r.title)}</div>
                    <div style="font-size:12px; color:var(--muted);">${due}</div>
                  </div>
                  <strong class="tabular" style="font-size:14px;">${fmt(r.amount)}</strong>
                </div>
              `;
            }).join("")}
          </div>
        </div>
      ` : ""}

      <div class="card">
        <div class="card-title-row">
          <h2 class="card-title">Últimos movimientos</h2>
          <button data-goto="transactions" class="link-btn">Ver todos</button>
        </div>
        <div class="divide-y">
          ${monthTxs.length ? monthTxs.slice(0, 5).map(txRowHtml).join("") : `<div style="padding:14px 0; text-align:center; font-size:13px; color:var(--muted);">Sin movimientos en este mes.</div>`}
        </div>
      </div>
    `;
  }

  function renderTransactions() {
    const monthTxs = state.transactions.filter((t) => isSameMonth(t.date, selectedMonth));
    const filtered = sortTransactionsDesc(monthTxs.filter((t) => {
      if (txTypeFilter !== "all" && t.type !== txTypeFilter) return false;
      if (txCatFilter !== "all" && t.categoryId !== txCatFilter) return false;
      if (txSearch.trim()) {
        const q = txSearch.toLowerCase();
        const catName = catById(t.categoryId).name.toLowerCase();
        if (!t.title.toLowerCase().includes(q) && !catName.includes(q) && !(t.note || "").toLowerCase().includes(q)) return false;
      }
      return true;
    }));

    const inc = filtered.filter((t) => t.type === "income").reduce((a, b) => a + b.amount, 0);
    const exp = filtered.filter((t) => t.type === "expense").reduce((a, b) => a + b.amount, 0);

    const groups = {};
    filtered.forEach((t) => {
      const key = new Date(t.date).toISOString().slice(0, 10);
      if (!groups[key]) groups[key] = [];
      groups[key].push(t);
    });
    const dayKeys = Object.keys(groups).sort((a, b) => b.localeCompare(a));

    return `
      ${monthSelectorHtml()}

      <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
        <div class="card" style="padding:12px 14px;">
          <div style="font-size:12px; color:var(--muted);">Ingresos</div>
          <div style="font-size:16px; font-weight:700; color:${INCOME_COLOR}" class="tabular">${fmt(inc)}</div>
        </div>
        <div class="card" style="padding:12px 14px;">
          <div style="font-size:12px; color:var(--muted);">Gastos</div>
          <div style="font-size:16px; font-weight:700; color:${EXPENSE_COLOR}" class="tabular">${fmt(exp)}</div>
        </div>
      </div>

      <input id="tx-search" class="input" type="search" value="${escapeHtml(txSearch)}" placeholder="Buscar concepto, categoría o nota..." />

      <div class="chips">
        <button data-tx-type="all" class="chip ${txTypeFilter === "all" ? "active" : ""}">Todos</button>
        <button data-tx-type="expense" class="chip ${txTypeFilter === "expense" ? "active" : ""}" style="${txTypeFilter === "expense" ? `background:${EXPENSE_COLOR}` : ""}">Gastos</button>
        <button data-tx-type="income" class="chip ${txTypeFilter === "income" ? "active" : ""}" style="${txTypeFilter === "income" ? `background:${INCOME_COLOR}` : ""}">Ingresos</button>
        <button data-tx-type="transfer" class="chip ${txTypeFilter === "transfer" ? "active" : ""}" style="${txTypeFilter === "transfer" ? "background:#6366F1" : ""}">Traspasos</button>
        <select id="tx-cat-filter" class="chip" style="padding:7px 10px;">
          <option value="all" ${txCatFilter === "all" ? "selected" : ""}>Todas las cat.</option>
          ${state.categories.map((c) => `<option value="${c.id}" ${txCatFilter === c.id ? "selected" : ""}>${escapeHtml(c.name)}</option>`).join("")}
        </select>
      </div>

      ${dayKeys.length ? dayKeys.map((day) => {
        const items = groups[day];
        const dayTotal = items.reduce((a, x) => a + txSignedCashflow(x), 0);
        const dayLabel = new Date(day + "T12:00:00").toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long" });
        return `
          <div style="display:flex; flex-direction:column; gap:6px;">
            <div style="display:flex; justify-content:space-between; padding:0 4px; font-size:12px; color:var(--muted); font-weight:600;">
              <span style="text-transform:capitalize;">${dayLabel}</span>
              <span class="tabular" style="color:${dayTotal >= 0 ? INCOME_COLOR : "var(--muted)"}">${fmt(dayTotal, true)}</span>
            </div>
            <div class="card divide-y" style="padding:4px 12px;">
              ${items.map(txRowHtml).join("")}
            </div>
          </div>
        `;
      }).join("") : `
        <div class="card" style="text-align:center; padding:32px 16px;">
          <div style="font-size:32px;">📭</div>
          <div style="font-weight:700; margin-top:6px;">Sin movimientos</div>
          <div style="font-size:13px; color:var(--muted); margin-top:4px;">Pulsa + arriba para registrar un ingreso o gasto.</div>
        </div>
      `}
    `;
  }

  function renderBudgets() {
    const monthTxs = state.transactions.filter((t) => t.type === "expense" && isSameMonth(t.date, selectedMonth));
    const enriched = state.budgets.map((b) => {
      const spent = monthTxs.filter((t) => t.categoryId === b.categoryId).reduce((a, x) => a + x.amount, 0);
      const ratio = b.limit > 0 ? spent / b.limit : 0;
      const color = ratio >= 1 ? EXPENSE_COLOR : ratio >= b.threshold ? WARNING_COLOR : INCOME_COLOR;
      return { b, spent, ratio, color, cat: catById(b.categoryId) };
    }).sort((a, b) => b.ratio - a.ratio);

    const totalLim = enriched.reduce((a, x) => a + x.b.limit, 0);
    const totalSpent = enriched.reduce((a, x) => a + x.spent, 0);
    const totalRatio = totalLim > 0 ? totalSpent / totalLim : 0;
    const totalColor = totalRatio >= 1 ? EXPENSE_COLOR : totalRatio >= 0.8 ? WARNING_COLOR : INCOME_COLOR;
    const remaining = totalLim - totalSpent;

    return `
      ${monthSelectorHtml()}

      ${enriched.length ? `
        <div class="card" style="display:flex; flex-direction:column; gap:12px;">
          <div style="display:flex; justify-content:space-between; align-items:flex-start;">
            <div>
              <div style="font-size:12px; color:var(--muted);">Presupuesto total del mes</div>
              <div style="display:flex; align-items:baseline; gap:6px; margin-top:2px;">
                <span style="font-size:24px; font-weight:800;" class="tabular">${fmtCompact(totalSpent)}</span>
                <span style="font-size:13px; color:var(--muted);">de ${fmtCompact(totalLim)}</span>
              </div>
            </div>
            <span class="tabular" style="padding:4px 10px; border-radius:999px; font-size:13px; font-weight:700; background:${totalColor}22; color:${totalColor}">${Math.round(totalRatio * 100)}%</span>
          </div>
          <div class="progress-track" style="height:10px;"><div class="progress-fill" style="width:${Math.min(100, totalRatio * 100)}%; background:${totalColor}"></div></div>
          <div style="display:flex; justify-content:space-between; font-size:12px;">
            <span class="tabular" style="font-weight:600; color:${remaining >= 0 ? "var(--muted)" : EXPENSE_COLOR}">
              ${remaining >= 0 ? `Disponible: ${fmt(remaining)}` : `Excedido en: ${fmt(Math.abs(remaining))}`}
            </span>
            <span style="color:var(--muted);">${enriched.length} categorías</span>
          </div>
        </div>
      ` : ""}

      ${enriched.length ? enriched.map((x) => swipeWrapHtml(`
        <button data-edit-budget="${x.b.id}" class="card" style="width:100%; text-align:left; cursor:pointer; display:flex; flex-direction:column; gap:10px;">
          <div style="display:flex; align-items:center; gap:12px; width:100%;">
            ${categoryBadge(x.cat)}
            <div style="flex:1; min-width:0;">
              <div style="font-size:15px; font-weight:700;" class="truncate">${escapeHtml(x.cat.name)}</div>
              <div style="font-size:12px; color:var(--muted);">
                ${x.b.recurring ? "Mensual" : "Solo este mes"}
                ${x.ratio >= 1 ? `<span style="color:${EXPENSE_COLOR}; font-weight:600;"> · Superado</span>` : x.ratio >= x.b.threshold ? `<span style="color:${WARNING_COLOR}; font-weight:600;"> · Cerca</span>` : ""}
              </div>
            </div>
            <div style="text-align:right; flex-shrink:0;">
              <div class="tabular" style="font-size:14px; font-weight:700; color:${x.ratio >= 1 ? EXPENSE_COLOR : "var(--text)"}">${fmt(x.spent)}</div>
              <div class="tabular" style="font-size:12px; color:var(--muted);">de ${fmt(x.b.limit)}</div>
            </div>
          </div>
          <div class="progress-track"><div class="progress-fill" style="width:${Math.min(100, x.ratio * 100)}%; background:${x.color}"></div></div>
          <div style="display:flex; justify-content:space-between; width:100%; font-size:12px;">
            <span class="tabular" style="color:${x.b.limit - x.spent >= 0 ? "var(--muted)" : EXPENSE_COLOR}">
              ${x.b.limit - x.spent >= 0 ? `Quedan ${fmt(x.b.limit - x.spent)}` : `Excedido en ${fmt(x.spent - x.b.limit)}`}
            </span>
            <strong class="tabular" style="color:${x.color}">${Math.round(x.ratio * 100)}%</strong>
          </div>
        </button>
      `, `data-edit-budget="${x.b.id}"`, `data-delete-budget="${x.b.id}"`, true)).join("") : `
        <div class="card" style="text-align:center; padding:32px 16px;">
          <div style="font-size:32px;">🎚️</div>
          <div style="font-weight:700; margin-top:6px;">Sin presupuestos</div>
          <div style="font-size:13px; color:var(--muted); margin-top:4px;">Pulsa + para definir límites mensuales.</div>
        </div>
      `}
    `;
  }

  function renderGoals() {
    if (selectedGoalId) {
      const g = state.goals.find((x) => x.id === selectedGoalId);
      if (g) return renderGoalDetail(g);
      selectedGoalId = null;
    }
    const saved = state.goals.reduce((a, g) => a + g.current, 0);
    const target = state.goals.reduce((a, g) => a + g.target, 0);
    const pct = target > 0 ? Math.min(1, saved / target) : 0;
    const r = 30, circ = 2 * Math.PI * r;

    return `
      ${state.goals.length ? `
        <div class="card" style="display:flex; align-items:center; gap:16px;">
          <div style="position:relative; width:74px; height:74px; display:flex; align-items:center; justify-content:center; flex-shrink:0;">
            <svg width="74" height="74" viewBox="0 0 74 74">
              <circle cx="37" cy="37" r="${r}" fill="none" stroke="${INCOME_COLOR}26" stroke-width="8"/>
              <circle cx="37" cy="37" r="${r}" fill="none" stroke="${INCOME_COLOR}" stroke-width="8" stroke-linecap="round"
                stroke-dasharray="${pct * circ} ${circ}" transform="rotate(-90 37 37)"/>
            </svg>
            <span class="tabular" style="position:absolute; font-size:13px; font-weight:700;">${Math.round(pct * 100)}%</span>
          </div>
          <div>
            <div style="font-size:12px; color:var(--muted);">Total ahorrado</div>
            <div class="tabular" style="font-size:22px; font-weight:800;">${fmt(saved)}</div>
            <div style="font-size:12px; color:var(--muted);">Objetivo global: ${fmt(target)}</div>
          </div>
        </div>
      ` : ""}

      ${state.goals.length ? state.goals.map((g) => {
        const gp = g.target > 0 ? Math.min(100, Math.round((g.current / g.target) * 100)) : 0;
        const done = g.current >= g.target && g.target > 0;
        const days = g.deadline ? daysFromToday(g.deadline) : null;
        return swipeWrapHtml(`
          <button data-open-goal="${g.id}" class="card" style="width:100%; text-align:left; cursor:pointer; display:flex; flex-direction:column; gap:10px;">
            <div style="display:flex; align-items:center; gap:12px; width:100%;">
              <div class="badge" style="background:${g.color}26;">${escapeHtml(g.emoji)}</div>
              <div style="flex:1; min-width:0;">
                <div style="font-size:15px; font-weight:700;" class="truncate">${escapeHtml(g.name)} ${done ? "✅" : ""}</div>
                <div style="font-size:12px; color:var(--muted);">${done ? "Objetivo completado" : days !== null ? `Quedan ${days} días` : "Sin fecha límite"}</div>
              </div>
              <span style="color:var(--muted); font-size:18px;">›</span>
            </div>
            <div class="progress-track"><div class="progress-fill" style="width:${gp}%; background:${done ? INCOME_COLOR : g.color}"></div></div>
            <div style="display:flex; justify-content:space-between; width:100%; font-size:13px;">
              <span class="tabular"><strong>${fmt(g.current)}</strong> <span style="color:var(--muted);">de ${fmt(g.target)}</span></span>
              <strong class="tabular" style="color:${g.color}">${gp}%</strong>
            </div>
          </button>
        `, `data-edit-goal="${g.id}"`, `data-delete-goal="${g.id}"`, true);
      }).join("") : `
        <div class="card" style="text-align:center; padding:32px 16px;">
          <div style="font-size:32px;">🎯</div>
          <div style="font-weight:700; margin-top:6px;">Sin metas de ahorro</div>
          <div style="font-size:13px; color:var(--muted); margin-top:4px;">Pulsa + para crear tu primer objetivo.</div>
        </div>
      `}
    `;
  }

  function renderGoalDetail(g) {
    const pct = g.target > 0 ? Math.min(1, g.current / g.target) : 0;
    const done = g.current >= g.target && g.target > 0;
    const rem = Math.max(0, g.target - g.current);
    const r = 64, circ = 2 * Math.PI * r;
    const days = g.deadline ? daysFromToday(g.deadline) : null;
    const monthsLeft = days ? Math.max(1, Math.ceil(days / 30)) : null;

    return `
      <button data-close-goal="1" class="link-btn" style="font-size:14px; text-align:left;">‹ Volver a metas</button>

      <div class="card" style="display:flex; flex-direction:column; align-items:center; text-align:center; gap:12px; padding:22px 16px;">
        <div style="position:relative; display:flex; align-items:center; justify-content:center;">
          <svg width="156" height="156" viewBox="0 0 156 156">
            <circle cx="78" cy="78" r="${r}" fill="none" stroke="${g.color}26" stroke-width="13"/>
            <circle cx="78" cy="78" r="${r}" fill="none" stroke="${done ? INCOME_COLOR : g.color}" stroke-width="13" stroke-linecap="round"
              stroke-dasharray="${pct * circ} ${circ}" transform="rotate(-90 78 78)"/>
          </svg>
          <div style="position:absolute; display:flex; flex-direction:column; align-items:center;">
            <span style="font-size:24px;">${escapeHtml(g.emoji)}</span>
            <span class="tabular" style="font-size:24px; font-weight:800;">${Math.round(pct * 100)}%</span>
          </div>
        </div>

        <div>
          <div class="tabular" style="font-size:24px; font-weight:800;">${fmt(g.current)}</div>
          <div style="font-size:13px; color:var(--muted);">de ${fmt(g.target)}</div>
        </div>

        ${done
          ? `<span style="padding:5px 12px; border-radius:999px; font-size:13px; font-weight:700; background:${INCOME_COLOR}22; color:${INCOME_COLOR}">¡Meta alcanzada!</span>`
          : `<div style="font-size:13px; color:var(--muted);">Faltan <strong>${fmt(rem)}</strong>${monthsLeft ? ` · Sugerido: ~${fmt(rem / monthsLeft)}/mes` : ""}</div>`
        }

        ${g.note ? `<div style="font-size:12px; color:var(--muted);">${escapeHtml(g.note)}</div>` : ""}

        <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px; width:100%;">
          <button data-goal-fund="deposit" data-goal-id="${g.id}" class="btn" style="background:${g.color}; color:#fff;">+ Aportar</button>
          <button data-goal-fund="withdraw" data-goal-id="${g.id}" class="btn btn-outline" ${g.current <= 0 ? "disabled" : ""}>− Retirar</button>
        </div>
        <div style="display:flex; gap:18px; padding-top:4px;">
          <button data-edit-goal="${g.id}" class="link-btn" style="font-size:13px;">Editar meta</button>
          <button data-delete-goal="${g.id}" class="link-btn" style="font-size:13px; color:${EXPENSE_COLOR}">Eliminar</button>
        </div>
      </div>

      <div class="card">
        <div class="card-title-row">
          <h2 class="card-title">Historial de aportaciones</h2>
          ${(g.contributions || []).length ? `<span style="font-size:12px; color:var(--muted);">Toca para editar</span>` : ""}
        </div>
        <div class="divide-y">
          ${(g.contributions || []).length ? [...g.contributions].sort((a, b) => new Date(b.date) - new Date(a.date)).map((c) => swipeWrapHtml(`
            <button data-edit-contrib="${c.id}" data-goal-id="${g.id}" class="row-btn" style="padding:9px 4px; justify-content:space-between;">
              <div style="text-align:left; min-width:0; flex:1;">
                <div style="font-size:13px; font-weight:600;" class="truncate">${escapeHtml(c.note || (c.amount >= 0 ? "Aportación" : "Retirada"))}</div>
                <div style="font-size:12px; color:var(--muted);">${new Date(c.date).toLocaleDateString("es-ES", { day: "numeric", month: "short", year: "numeric" })}${c.transactionId ? " · en Movim." : ""}</div>
              </div>
              <div style="display:flex; align-items:center; gap:6px; flex-shrink:0;">
                <strong class="tabular" style="font-size:13px; color:${c.amount >= 0 ? INCOME_COLOR : EXPENSE_COLOR}">${fmt(c.amount, true)}</strong>
                <span style="color:var(--muted); font-size:14px;">›</span>
              </div>
            </button>
          `, `data-edit-contrib="${c.id}" data-goal-id="${g.id}"`, `data-delete-contrib="${c.id}" data-goal-id="${g.id}"`, false)).join("") : `<div style="padding:10px 0; font-size:13px; color:var(--muted);">Aún no hay aportaciones registradas.</div>`}
        </div>
      </div>
    `;
  }

  function renderRecurring() {
    const actExp = state.recurring.filter((r) => r.active && r.type === "expense");
    const actInc = state.recurring.filter((r) => r.active && r.type === "income");
    const paused = state.recurring.filter((r) => !r.active);

    const monthlyExp = actExp.reduce((a, r) => a + r.amount * monthlyFactor(r.frequency), 0);
    const subsExp = actExp.filter((r) => r.isSubscription).reduce((a, r) => a + r.amount * monthlyFactor(r.frequency), 0);
    const monthlyInc = actInc.reduce((a, r) => a + r.amount * monthlyFactor(r.frequency), 0);

    function cardHtml(r) {
      const cat = catById(r.categoryId);
      const days = daysFromToday(r.nextDue);
      const due = days === 0 ? "Hoy" : days === 1 ? "Mañana" : days > 0 ? `En ${days} días` : "Pendiente";
      return swipeWrapHtml(`
        <div class="card" style="padding:12px 14px; display:flex; align-items:center; gap:10px; opacity:${r.active ? 1 : 0.6};">
          ${categoryBadge(cat)}
          <button data-edit-rec="${r.id}" style="flex:1; min-width:0; border:0; background:transparent; color:inherit; text-align:left; cursor:pointer; padding:0;">
            <div style="font-size:14px; font-weight:600; display:flex; align-items:center; gap:6px;" class="truncate">
              <span>${escapeHtml(r.title)}</span>
              ${r.isSubscription ? `<span style="padding:2px 6px; border-radius:999px; font-size:11px; background:#0F766E22; color:${ACCENT_COLOR};">Suscrip.</span>` : ""}
            </div>
            <div style="font-size:12px; color:${days <= 2 && r.active ? WARNING_COLOR : "var(--muted)"}">${freqLabel(r.frequency)} · ${due}</div>
          </button>
          <div style="text-align:right; flex-shrink:0;">
            <div class="tabular" style="font-size:14px; font-weight:700; color:${r.type === "income" ? INCOME_COLOR : "var(--text)"}">${fmt(r.type === "income" ? r.amount : -r.amount, true)}</div>
            <button data-record-rec="${r.id}" class="link-btn" style="font-size:12px;">Registrar</button>
          </div>
        </div>
      `, `data-edit-rec="${r.id}"`, `data-delete-rec="${r.id}"`, true);
    }

    return `
      <div class="card" style="display:flex; flex-direction:column; gap:10px;">
        <div style="display:flex; justify-content:space-between; align-items:flex-start;">
          <div>
            <div style="font-size:12px; color:var(--muted);">Compromiso fijo mensual</div>
            <div class="tabular" style="font-size:24px; font-weight:800;">${fmt(monthlyExp)}</div>
          </div>
          <div style="text-align:right;">
            <div style="font-size:12px; color:var(--muted);">Anual estimado</div>
            <div class="tabular" style="font-size:14px; font-weight:700; color:${EXPENSE_COLOR}">${fmtCompact(monthlyExp * 12)}</div>
          </div>
        </div>
        <div style="display:flex; justify-content:space-between; font-size:12px; padding-top:8px; border-top:1px solid var(--border);">
          <span>Suscripciones: <strong class="tabular">${fmt(subsExp)}/mes</strong></span>
          ${monthlyInc > 0 ? `<span class="tabular" style="font-weight:700; color:${INCOME_COLOR}">+${fmtCompact(monthlyInc)} ing.</span>` : ""}
        </div>
      </div>

      ${actExp.length ? `<div style="font-size:12px; font-weight:700; color:var(--muted); padding:0 4px;">Gastos fijos y suscripciones</div>${actExp.map(cardHtml).join("")}` : ""}
      ${actInc.length ? `<div style="font-size:12px; font-weight:700; color:var(--muted); padding:0 4px;">Ingresos recurrentes</div>${actInc.map(cardHtml).join("")}` : ""}
      ${paused.length ? `<div style="font-size:12px; font-weight:700; color:var(--muted); padding:0 4px;">Pausados</div>${paused.map(cardHtml).join("")}` : ""}
    `;
  }

  function assetTypeLabel(type) {
    return { pension: "Plan de pensiones", etf: "ETF / Inversión", other: "Otro activo" }[type] || "Activo";
  }

  function renderPatrimonioChartSVG(assets) {
    const monthTotals = {};
    assets.forEach((a) => {
      (a.history || []).forEach((h) => {
        const key = String(h.date || "").slice(0, 7);
        if (!key) return;
        if (!monthTotals[key]) monthTotals[key] = 0;
        monthTotals[key] += Number(h.value) || 0;
      });
    });
    const keys = Object.keys(monthTotals).sort().slice(-12);
    if (keys.length < 2) {
      return `<div style="padding:18px 0; text-align:center; font-size:13px; color:var(--muted);">Actualiza el valor de tus activos al menos 2 meses para ver la evolución.</div>`;
    }
    const vals = keys.map((k) => monthTotals[k]);
    const minVal = Math.min(...vals);
    const maxVal = Math.max(...vals);
    const span = Math.max(maxVal - minVal, maxVal * 0.08, 100);
    const lo = Math.max(0, minVal - span * 0.25);
    const hi = maxVal + span * 0.15;

    const w = 340, h = 148, padX = 16, topY = 16, baseY = 120;
    const plotW = w - padX * 2, plotH = baseY - topY;
    const pts = keys.map((k, i) => {
      const x = padX + (i / (keys.length - 1)) * plotW;
      const y = baseY - ((monthTotals[k] - lo) / (hi - lo)) * plotH;
      const [yy, mm] = k.split("-");
      const lbl = shortMonth(new Date(Number(yy), Number(mm) - 1, 1));
      return { x, y, val: monthTotals[k], lbl };
    });

    const lineD = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
    const areaD = `${lineD} L${pts[pts.length - 1].x.toFixed(1)},${baseY} L${pts[0].x.toFixed(1)},${baseY} Z`;

    return `
      <div style="display:flex; justify-content:space-between; font-size:12px; color:var(--muted); margin-bottom:6px;">
        <span>Mín ${fmtCompact(minVal)}</span>
        <span>Máx ${fmtCompact(maxVal)}</span>
      </div>
      <svg viewBox="0 0 ${w} ${h}" style="width:100%; height:auto; overflow:visible;">
        <defs>
          <linearGradient id="patrimGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${ACCENT_COLOR}" stop-opacity="0.32" />
            <stop offset="100%" stop-color="${ACCENT_COLOR}" stop-opacity="0.02" />
          </linearGradient>
        </defs>
        <line x1="${padX}" y1="${baseY}" x2="${w - padX}" y2="${baseY}" stroke="currentColor" stroke-opacity="0.1" />
        <path d="${areaD}" fill="url(#patrimGrad)" />
        <path d="${lineD}" fill="none" stroke="${ACCENT_COLOR}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
        ${pts.map((p) => `
          <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="3.5" fill="${ACCENT_COLOR}" stroke="var(--card)" stroke-width="1.5"><title>${p.lbl}: ${fmt(p.val)}</title></circle>
          <text x="${p.x.toFixed(1)}" y="138" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.65">${p.lbl}</text>
        `).join("")}
      </svg>
    `;
  }

  function renderPatrimonio() {
    if (selectedAssetId) {
      const a = (state.assets || []).find((x) => x.id === selectedAssetId);
      if (a) return renderAssetDetail(a);
      selectedAssetId = null;
    }

    const assets = state.assets || [];
    const totalInvested = assets.reduce((s, a) => s + (Number(a.currentValue) || 0), 0);
    const totalInit = assets.reduce((s, a) => s + (Number(a.initialValue) || 0), 0);
    const gain = totalInvested - totalInit;
    const gainPct = totalInit > 0 ? (gain / totalInit) * 100 : 0;

    const savingsAcc = state.savingsAccount || { name: "Cuenta de ahorro", initialBalance: 0 };
    const savingsInitial = Number(savingsAcc.initialBalance) || 0;
    const netCashflow = (state.transactions || []).reduce((s, t) => s + txSignedCashflow(t), 0);
    const savingsTotal = savingsInitial + netCashflow;

    const grandTotal = totalInvested + savingsTotal;

    return `
      <div class="hero-card">
        <div class="hero-top">
          <div>
            <div class="hero-label">Patrimonio total</div>
            <div class="hero-balance tabular">${fmt(grandTotal)}</div>
          </div>
          ${totalInit > 0 ? `<div class="savings-pill">Rentab. inv.<strong>${gain >= 0 ? "+" : ""}${gainPct.toFixed(1)}%</strong></div>` : ""}
        </div>
        <div class="hero-metrics">
          <div class="hero-metric">
            <div class="hero-metric-icon">🏦</div>
            <div style="min-width:0;">
              <div style="font-size:11px; opacity:.8;">Ahorro</div>
              <div style="font-size:14px; font-weight:700;" class="tabular truncate">${fmtCompact(savingsTotal)}</div>
            </div>
          </div>
          <div class="hero-metric">
            <div class="hero-metric-icon">📈</div>
            <div style="min-width:0;">
              <div style="font-size:11px; opacity:.8;">Inversiones</div>
              <div style="font-size:14px; font-weight:700;" class="tabular truncate">${fmtCompact(totalInvested)}</div>
            </div>
          </div>
        </div>
        <div class="hero-footer">
          <span>Capital inv. inicial: <strong class="tabular">${fmtCompact(totalInit)}</strong></span>
          <strong class="tabular" style="color:${gain >= 0 ? "#A7F3D0" : "#FECACA"}">${fmt(gain, true)}</strong>
        </div>
      </div>

      <!-- Cuenta de ahorro / banco vinculada al balance de movimientos -->
      <div class="card" style="display:flex; flex-direction:column; gap:10px;">
        <div style="display:flex; align-items:center; gap:12px;">
          <div class="badge" style="background:#0A84FF26;">🏦</div>
          <div style="flex:1; min-width:0;">
            <div style="font-size:15px; font-weight:700;" class="truncate">${escapeHtml(savingsAcc.name || "Cuenta de ahorro")}</div>
            <div style="font-size:12px; color:var(--muted);">Saldo en banco ± balance movimientos</div>
          </div>
          <div style="text-align:right; flex-shrink:0;">
            <div class="tabular" style="font-size:16px; font-weight:800;">${fmt(savingsTotal)}</div>
            <div class="tabular" style="font-size:12px; font-weight:700; color:${netCashflow >= 0 ? INCOME_COLOR : EXPENSE_COLOR}">${fmt(netCashflow, true)} bal.</div>
          </div>
        </div>
        <div style="display:flex; justify-content:space-between; font-size:12px; color:var(--muted); padding-top:6px; border-top:1px solid var(--border);">
          <span>Ahorros en banco: <strong class="tabular" style="color:var(--text);">${fmt(savingsInitial)}</strong></span>
          <span>Balance mov.: <strong class="tabular" style="color:${netCashflow >= 0 ? INCOME_COLOR : EXPENSE_COLOR};">${fmt(netCashflow, true)}</strong></span>
        </div>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
          <button data-edit-savings="1" class="btn btn-primary" style="padding:8px 10px; font-size:12px;">Configurar saldo</button>
          <button data-goto="transactions" class="btn btn-outline" style="padding:8px 10px; font-size:12px;">Ver movimientos</button>
        </div>
      </div>

      ${assets.length ? `
        <div class="card">
          <div class="card-title-row">
            <h2 class="card-title">Evolución inversiones</h2>
            <span style="font-size:12px; color:var(--muted);">Últimos registros</span>
          </div>
          ${renderPatrimonioChartSVG(assets)}
        </div>
      ` : ""}

      ${assets.length ? assets.map((a) => {
        const diff = (Number(a.currentValue) || 0) - (Number(a.initialValue) || 0);
        const pct = a.initialValue > 0 ? (diff / a.initialValue) * 100 : 0;
        const lastHist = (a.history || []).slice().sort((x, y) => String(y.date).localeCompare(String(x.date)))[0];
        const lastDateStr = lastHist ? new Date(lastHist.date).toLocaleDateString("es-ES", { month: "short", year: "numeric" }) : "Sin actualizar";
        return swipeWrapHtml(`
          <div class="card" style="display:flex; flex-direction:column; gap:10px;">
            <button data-open-asset="${a.id}" style="border:0; background:transparent; color:inherit; display:flex; align-items:center; gap:12px; width:100%; text-align:left; cursor:pointer; padding:0;">
              <div class="badge" style="background:${a.color}26;">${escapeHtml(a.emoji)}</div>
              <div style="flex:1; min-width:0;">
                <div style="font-size:15px; font-weight:700;" class="truncate">${escapeHtml(a.name)}</div>
                <div style="font-size:12px; color:var(--muted);">${assetTypeLabel(a.type)} · Act. ${lastDateStr}</div>
              </div>
              <div style="text-align:right; flex-shrink:0;">
                <div class="tabular" style="font-size:16px; font-weight:800;">${fmt(a.currentValue)}</div>
                <div class="tabular" style="font-size:12px; font-weight:700; color:${diff >= 0 ? INCOME_COLOR : EXPENSE_COLOR}">${fmt(diff, true)} (${pct >= 0 ? "+" : ""}${pct.toFixed(1)}%)</div>
              </div>
            </button>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; padding-top:4px; border-top:1px solid var(--border);">
              <button data-update-asset="${a.id}" class="btn btn-primary" style="padding:8px 10px; font-size:12px;">Actualizar valor</button>
              <button data-open-asset="${a.id}" class="btn btn-outline" style="padding:8px 10px; font-size:12px;">Ver histórico</button>
            </div>
          </div>
        `, `data-edit-asset="${a.id}"`, `data-delete-asset="${a.id}"`, true);
      }).join("") : `
        <div class="card" style="text-align:center; padding:32px 16px;">
          <div style="font-size:32px;">📈</div>
          <div style="font-weight:700; margin-top:6px;">Sin activos registrados</div>
          <div style="font-size:13px; color:var(--muted); margin-top:4px;">Pulsa + para añadir tu plan de pensiones, ETF o fondos.</div>
        </div>
      `}
    `;
  }

  function renderAssetDetail(a) {
    const diff = (Number(a.currentValue) || 0) - (Number(a.initialValue) || 0);
    const pct = a.initialValue > 0 ? (diff / a.initialValue) * 100 : 0;
    const hist = (a.history || []).slice().sort((x, y) => String(y.date).localeCompare(String(x.date)));

    return `
      <button data-close-asset="1" class="link-btn" style="font-size:14px; text-align:left;">‹ Volver a patrimonio</button>

      <div class="card" style="display:flex; flex-direction:column; align-items:center; text-align:center; gap:10px; padding:20px 16px;">
        <div class="badge" style="width:48px; height:48px; font-size:22px; background:${a.color}26;">${escapeHtml(a.emoji)}</div>
        <div>
          <div style="font-size:18px; font-weight:800;">${escapeHtml(a.name)}</div>
          <div style="font-size:12px; color:var(--muted);">${assetTypeLabel(a.type)}</div>
        </div>
        <div class="tabular" style="font-size:30px; font-weight:800;">${fmt(a.currentValue)}</div>
        <div class="tabular" style="font-size:13px; font-weight:700; color:${diff >= 0 ? INCOME_COLOR : EXPENSE_COLOR}">
          ${fmt(diff, true)} (${pct >= 0 ? "+" : ""}${pct.toFixed(1)}%) vs. inicial (${fmtCompact(a.initialValue)})
        </div>
        ${a.note ? `<div style="font-size:12px; color:var(--muted);">${escapeHtml(a.note)}</div>` : ""}
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px; width:100%; padding-top:4px;">
          <button data-update-asset="${a.id}" class="btn btn-primary">Actualizar valor</button>
          <button data-edit-asset="${a.id}" class="btn btn-outline">Editar activo</button>
        </div>
        <button data-delete-asset="${a.id}" class="link-btn" style="font-size:12px; color:${EXPENSE_COLOR}; margin-top:2px;">Eliminar activo</button>
      </div>

      <div class="card">
        <div class="card-title-row"><h2 class="card-title">Histórico mensual</h2></div>
        <div class="divide-y">
          ${hist.length ? hist.map((h, idx) => {
            const prev = hist[idx + 1];
            const delta = prev ? (Number(h.value) - Number(prev.value)) : null;
            return `
              <div style="display:flex; justify-content:space-between; align-items:center; padding:9px 0;">
                <div>
                  <div style="font-size:13px; font-weight:600; text-transform:capitalize;">${new Date(h.date).toLocaleDateString("es-ES", { month: "long", year: "numeric" })}</div>
                  <div style="font-size:12px; color:var(--muted);">${escapeHtml(h.note || new Date(h.date).toLocaleDateString("es-ES", { day: "numeric", month: "short" }))}</div>
                </div>
                <div style="text-align:right;">
                  <div class="tabular" style="font-size:14px; font-weight:700;">${fmt(h.value)}</div>
                  ${delta !== null ? `<div class="tabular" style="font-size:11px; font-weight:600; color:${delta >= 0 ? INCOME_COLOR : EXPENSE_COLOR}">${fmt(delta, true)}</div>` : ""}
                </div>
              </div>
            `;
          }).join("") : `<div style="padding:10px 0; font-size:13px; color:var(--muted);">Aún no hay registros mensuales.</div>`}
        </div>
      </div>
    `;
  }

  function render() {
    applyTheme();
    const titles = {
      dashboard: "Resumen",
      transactions: "Movimientos",
      budgets: "Presupuestos",
      goals: selectedGoalId ? "Detalle de meta" : "Metas de ahorro",
      recurring: "Fijos y suscripciones",
      patrimonio: selectedAssetId ? "Detalle de activo" : "Patrimonio",
      salud: "Salud Financiera"
    };
    const globalTopBar = document.getElementById("global-top-bar");
    if (globalTopBar) globalTopBar.classList.toggle("hidden", currentTab === "dashboard");
    document.getElementById("nav-title").textContent = titles[currentTab];

    document.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.tab === currentTab);
    });

    const content = document.getElementById("app-content");
    if (currentTab === "dashboard") content.innerHTML = renderDashboard();
    else if (currentTab === "transactions") content.innerHTML = renderTransactions();
    else if (currentTab === "budgets") content.innerHTML = renderBudgets();
    else if (currentTab === "goals") content.innerHTML = renderGoals();
    else if (currentTab === "recurring") content.innerHTML = renderRecurring();
    else if (currentTab === "patrimonio") content.innerHTML = renderPatrimonio();
    else if (currentTab === "salud" && window.MiCarteraSalud) {
      content.innerHTML = window.MiCarteraSalud.renderView({
        state,
        selectedMonth,
        helpers: { isSameMonth, catById, monthlyFactor, fmt, fmtCompact, parseAmt }
      });
    }

    bindContentEvents();
  }

  function openModal(title, html, onSave, saveLabel = "Guardar") {
    document.getElementById("modal-title").textContent = title;
    document.getElementById("modal-body").innerHTML = html;
    const saveBtn = document.getElementById("modal-save");
    saveBtn.textContent = saveLabel;
    saveBtn.classList.toggle("hidden", !onSave);
    activeModalSave = onSave;
    const modalRoot = document.getElementById("modal-root");
    const modalSheet = document.getElementById("modal-sheet");
    if (modalSheet) {
      modalSheet.classList.remove("dragging");
      modalSheet.style.transform = "";
    }
    if (modalRoot) {
      modalRoot.style.backgroundColor = "";
      modalRoot.classList.remove("hidden");
    }
  }

  function closeModal() {
    const modalRoot = document.getElementById("modal-root");
    const modalSheet = document.getElementById("modal-sheet");
    if (modalSheet) {
      modalSheet.classList.remove("dragging");
      modalSheet.style.transform = "";
    }
    if (modalRoot) {
      modalRoot.style.backgroundColor = "";
      modalRoot.classList.add("hidden");
    }
    activeModalSave = null;
  }

  function openTxModal(existingId = null, initialType = "expense") {
    const existing = existingId ? state.transactions.find((t) => t.id === existingId) : null;
    const banks = Array.isArray(state.banks) && state.banks.length ? state.banks : DEFAULT_BANKS;
    let txType = existing ? existing.type : initialType;
    let selCat = existing && existing.categoryId ? existing.categoryId : "c-food";
    let selBank = existing ? bankById(existing.fromBankId || existing.bankId).id : banks[0].id;
    let selToBank = existing && existing.toBankId
      ? bankById(existing.toBankId).id
      : (banks[1] ? banks[1].id : banks[0].id);
    const defDate = existing ? existing.date.slice(0, 10) : new Date().toISOString().slice(0, 10);

    function bankChipList(selectedId, attrName) {
      return banks.map((b) => `
        <button type="button" ${attrName}="${b.id}" class="chip" style="${selectedId === b.id ? `background:${b.color}; color:#fff; border-color:transparent;` : ""} display:inline-flex; align-items:center; gap:6px;">
          <span style="width:7px; height:7px; border-radius:50%; background:${selectedId === b.id ? "#fff" : b.color};"></span>
          ${escapeHtml(b.name)}
        </button>
      `).join("");
    }

    function renderBody() {
      const cats = state.categories.filter((c) => c.kind === "both" || c.kind === txType);
      if (txType !== "transfer" && !cats.find((c) => c.id === selCat) && cats.length) selCat = cats[0].id;
      const isTransfer = txType === "transfer";
      return `
        <div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:5px; background:var(--card-alt); padding:4px; border-radius:12px; border:1px solid var(--border);">
          <button type="button" data-mtype="expense" class="btn" style="padding:8px 4px; font-size:12px; background:${txType === "expense" ? "var(--card)" : "transparent"}; color:${txType === "expense" ? EXPENSE_COLOR : "var(--muted)"}">Gasto</button>
          <button type="button" data-mtype="income" class="btn" style="padding:8px 4px; font-size:12px; background:${txType === "income" ? "var(--card)" : "transparent"}; color:${txType === "income" ? INCOME_COLOR : "var(--muted)"}">Ingreso</button>
          <button type="button" data-mtype="transfer" class="btn" style="padding:8px 4px; font-size:12px; background:${isTransfer ? "var(--card)" : "transparent"}; color:${isTransfer ? "#6366F1" : "var(--muted)"}">⇄ Traspaso</button>
        </div>
        <div>
          <label style="display:block; font-size:12px; color:var(--muted); margin-bottom:4px;">Importe (${state.currency})</label>
          <input id="m-amount" class="input tabular" type="text" inputmode="decimal" value="${existing ? String(existing.amount).replace(".", ",") : ""}" placeholder="0,00" style="font-size:24px; font-weight:800;" />
        </div>
        <input id="m-title" class="input" type="text" value="${existing ? escapeHtml(existing.title) : ""}" placeholder="${isTransfer ? "Concepto opcional (ej. Paso nómina)" : "Concepto (ej. Supermercado)"}" />
        <input id="m-date" class="input" type="date" value="${defDate}" />
        <input id="m-note" class="input" type="text" value="${existing ? escapeHtml(existing.note || "") : ""}" placeholder="Nota opcional" />
        ${isTransfer ? `
          <div style="display:flex; flex-direction:column; gap:10px; padding:12px; border-radius:14px; background:var(--card-alt); border:1px solid var(--border);">
            <div>
              <div style="font-size:12px; color:var(--muted); margin-bottom:6px; font-weight:600;">Desde banco (sale dinero)</div>
              <div style="display:flex; flex-wrap:wrap; gap:8px;">${bankChipList(selBank, "data-mbank")}</div>
            </div>
            <div>
              <div style="font-size:12px; color:var(--muted); margin-bottom:6px; font-weight:600;">Hacia banco (entra dinero)</div>
              <div style="display:flex; flex-wrap:wrap; gap:8px;">${bankChipList(selToBank, "data-mtobank")}</div>
            </div>
            <div style="font-size:11.5px; color:var(--muted);">No afecta al total de ingresos ni gastos; solo mueve el saldo entre tus bancos.</div>
          </div>
        ` : `
          <div>
            <div style="font-size:12px; color:var(--muted); margin-bottom:6px;">Banco / Cuenta</div>
            <div style="display:flex; flex-wrap:wrap; gap:8px;">${bankChipList(selBank, "data-mbank")}</div>
          </div>
          <div>
            <div style="font-size:12px; color:var(--muted); margin-bottom:6px;">Categoría</div>
            <div class="cat-grid">
              ${cats.map((c) => `
                <button type="button" data-mcat="${c.id}" class="cat-tile" style="border-color:${selCat === c.id ? c.color : "var(--border)"}; background:${selCat === c.id ? c.color + "1A" : "var(--card-alt)"}">
                  <span style="font-size:18px;">${escapeHtml(c.emoji)}</span>
                  <span style="font-size:12px; font-weight:600; width:100%; text-align:center;" class="truncate">${escapeHtml(c.name)}</span>
                </button>
              `).join("")}
            </div>
          </div>
        `}
        ${existing ? `<button type="button" id="m-delete" class="btn btn-danger">Eliminar movimiento</button>` : ""}
      `;
    }

    function updateChipGroup(body, attr, activeId) {
      body.querySelectorAll(`[${attr}]`).forEach((b) => {
        const bk = bankById(b.getAttribute(attr));
        const active = activeId === bk.id;
        b.style.background = active ? bk.color : "";
        b.style.color = active ? "#fff" : "";
        b.style.borderColor = active ? "transparent" : "";
        const dot = b.querySelector("span");
        if (dot) dot.style.background = active ? "#fff" : bk.color;
      });
    }

    function wire() {
      const body = document.getElementById("modal-body");
      body.querySelectorAll("[data-mtype]").forEach((btn) => (btn.onclick = () => {
        const amt = document.getElementById("m-amount").value;
        const ttl = document.getElementById("m-title").value;
        const dt = document.getElementById("m-date").value;
        const nt = document.getElementById("m-note").value;
        txType = btn.dataset.mtype;
        if (txType === "transfer" && selToBank === selBank && banks.length > 1) {
          selToBank = banks.find((b) => b.id !== selBank).id;
        }
        body.innerHTML = renderBody();
        document.getElementById("m-amount").value = amt;
        document.getElementById("m-title").value = ttl;
        document.getElementById("m-date").value = dt;
        document.getElementById("m-note").value = nt;
        wire();
      }));
      body.querySelectorAll("[data-mbank]").forEach((btn) => (btn.onclick = () => {
        selBank = btn.dataset.mbank;
        updateChipGroup(body, "data-mbank", selBank);
      }));
      body.querySelectorAll("[data-mtobank]").forEach((btn) => (btn.onclick = () => {
        selToBank = btn.dataset.mtobank;
        updateChipGroup(body, "data-mtobank", selToBank);
      }));
      body.querySelectorAll("[data-mcat]").forEach((btn) => (btn.onclick = () => {
        selCat = btn.dataset.mcat;
        body.querySelectorAll("[data-mcat]").forEach((b) => {
          const c = catById(b.dataset.mcat);
          b.style.borderColor = selCat === c.id ? c.color : "var(--border)";
          b.style.background = selCat === c.id ? c.color + "1A" : "var(--card-alt)";
        });
      }));
      const del = document.getElementById("m-delete");
      if (del) del.onclick = () => {
        state.transactions = state.transactions.filter((t) => t.id !== existing.id);
        saveState(); closeModal(); render(); showToast("Movimiento eliminado");
      };
    }

    openModal(existing ? "Editar movimiento" : (initialType === "transfer" ? "Traspaso entre bancos" : "Nuevo movimiento"), renderBody(), () => {
      const amt = parseAmt(document.getElementById("m-amount").value);
      let title = document.getElementById("m-title").value.trim();
      const dateVal = document.getElementById("m-date").value;
      const note = document.getElementById("m-note").value.trim();
      if (!Number.isFinite(amt) || amt <= 0) { showToast("Introduce un importe válido"); return; }

      const iso = new Date(dateVal + "T12:00:00").toISOString();

      if (txType === "transfer") {
        if (banks.length < 2) {
          showToast("Añade al menos 2 bancos en Ajustes para hacer traspasos");
          return;
        }
        if (selBank === selToBank) {
          showToast("Elige dos bancos distintos");
          return;
        }
        const fromB = bankById(selBank);
        const toB = bankById(selToBank);
        if (!title) title = `Traspaso: ${fromB.name} → ${toB.name}`;
        const data = { title, amount: amt, type: "transfer", date: iso, fromBankId: selBank, toBankId: selToBank, bankId: selBank, note };
        if (existing) {
          Object.assign(existing, data);
          showToast("Traspaso actualizado");
        } else {
          state.transactions.push({ id: uid("tx"), ...data, createdAt: new Date().toISOString() });
          showToast("Traspaso registrado");
        }
        saveState(); closeModal(); render();
        return;
      }

      if (!title) { showToast("Introduce un concepto"); return; }
      if (existing) {
        Object.assign(existing, { title, amount: amt, type: txType, date: iso, categoryId: selCat, bankId: selBank, note });
        showToast("Movimiento actualizado");
      } else {
        state.transactions.push({ id: uid("tx"), title, amount: amt, type: txType, date: iso, categoryId: selCat, bankId: selBank, note, createdAt: new Date().toISOString() });
        showToast("Movimiento añadido");
      }
      saveState(); closeModal(); render();
    });
    wire();
  }

  function openBudgetModal(existingId = null) {
    const existing = existingId ? state.budgets.find((b) => b.id === existingId) : null;
    const expCats = state.categories.filter((c) => c.kind === "expense" || c.kind === "both");
    const html = `
      <div>
        <label style="display:block; font-size:12px; color:var(--muted); margin-bottom:4px;">Categoría</label>
        <select id="b-cat" class="select">
          ${expCats.map((c) => `<option value="${c.id}" ${existing && existing.categoryId === c.id ? "selected" : ""}>${escapeHtml(c.emoji)} ${escapeHtml(c.name)}</option>`).join("")}
        </select>
      </div>
      <div>
        <label style="display:block; font-size:12px; color:var(--muted); margin-bottom:4px;">Límite mensual (${state.currency})</label>
        <input id="b-limit" class="input tabular" type="text" inputmode="decimal" value="${existing ? String(existing.limit).replace(".", ",") : ""}" placeholder="250,00" style="font-size:20px; font-weight:700;" />
      </div>
      <div>
        <div style="display:flex; justify-content:space-between; font-size:12px; margin-bottom:6px;">
          <span style="color:var(--muted);">Aviso visual al llegar al</span>
          <strong id="b-th-lbl" class="tabular" style="color:${WARNING_COLOR}">${Math.round((existing ? existing.threshold : 0.8) * 100)}%</strong>
        </div>
        <input id="b-threshold" type="range" min="50" max="95" step="5" value="${Math.round((existing ? existing.threshold : 0.8) * 100)}" style="width:100%;" />
      </div>
      <label style="display:flex; justify-content:space-between; align-items:center; font-size:14px;">
        <span>Repetir cada mes</span>
        <input id="b-rec" type="checkbox" ${!existing || existing.recurring ? "checked" : ""} />
      </label>
      ${existing ? `<button type="button" id="b-delete" class="btn btn-danger">Eliminar presupuesto</button>` : ""}
    `;
    openModal(existing ? "Editar presupuesto" : "Nuevo presupuesto", html, () => {
      const limit = parseAmt(document.getElementById("b-limit").value);
      if (!Number.isFinite(limit) || limit <= 0) { showToast("Introduce un límite válido"); return; }
      const catId = document.getElementById("b-cat").value;
      const threshold = Number(document.getElementById("b-threshold").value) / 100;
      const recurring = document.getElementById("b-rec").checked;
      if (existing) {
        Object.assign(existing, { categoryId: catId, limit, threshold, recurring });
        showToast("Presupuesto actualizado");
      } else {
        state.budgets = state.budgets.filter((b) => b.categoryId !== catId);
        state.budgets.push({ id: uid("b"), categoryId: catId, limit, threshold, recurring, month: selectedMonth.getMonth() + 1, year: selectedMonth.getFullYear() });
        showToast("Presupuesto creado");
      }
      saveState(); closeModal(); render();
    });
    document.getElementById("b-threshold").oninput = (e) => {
      document.getElementById("b-th-lbl").textContent = `${e.target.value}%`;
    };
    const del = document.getElementById("b-delete");
    if (del) del.onclick = () => {
      state.budgets = state.budgets.filter((b) => b.id !== existing.id);
      saveState(); closeModal(); render(); showToast("Presupuesto eliminado");
    };
  }

  function openGoalModal(existingId = null) {
    const existing = existingId ? state.goals.find((g) => g.id === existingId) : null;
    const html = `
      <input id="g-name" class="input" type="text" value="${existing ? escapeHtml(existing.name) : ""}" placeholder="Nombre de la meta" />
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
        <div>
          <label style="display:block; font-size:12px; color:var(--muted); margin-bottom:4px;">Objetivo (${state.currency})</label>
          <input id="g-target" class="input tabular" type="text" inputmode="decimal" value="${existing ? String(existing.target).replace(".", ",") : ""}" placeholder="2000" />
        </div>
        ${!existing ? `
          <div>
            <label style="display:block; font-size:12px; color:var(--muted); margin-bottom:4px;">Inicial</label>
            <input id="g-initial" class="input tabular" type="text" inputmode="decimal" placeholder="0" />
          </div>
        ` : `
          <div>
            <label style="display:block; font-size:12px; color:var(--muted); margin-bottom:4px;">Emoji</label>
            <input id="g-emoji" class="input" type="text" value="${escapeHtml(existing.emoji)}" style="text-align:center;" />
          </div>
        `}
      </div>
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
        <div>
          <label style="display:block; font-size:12px; color:var(--muted); margin-bottom:4px;">Fecha límite</label>
          <input id="g-date" class="input" type="date" value="${existing && existing.deadline ? existing.deadline.slice(0, 10) : ""}" />
        </div>
        <div>
          <label style="display:block; font-size:12px; color:var(--muted); margin-bottom:4px;">Color</label>
          <input id="g-color" class="input" type="color" value="${existing ? existing.color : "#00B894"}" style="height:40px; padding:4px;" />
        </div>
      </div>
      <input id="g-note" class="input" type="text" value="${existing ? escapeHtml(existing.note || "") : ""}" placeholder="Nota opcional" />
    `;
    openModal(existing ? "Editar meta" : "Nueva meta", html, () => {
      const name = document.getElementById("g-name").value.trim();
      const target = parseAmt(document.getElementById("g-target").value);
      if (!name || !Number.isFinite(target) || target <= 0) { showToast("Revisa el nombre y objetivo"); return; }
      const dateVal = document.getElementById("g-date").value;
      const color = document.getElementById("g-color").value;
      const note = document.getElementById("g-note").value.trim();
      if (existing) {
        existing.name = name; existing.target = target; existing.color = color; existing.note = note;
        existing.deadline = dateVal ? new Date(dateVal + "T12:00:00").toISOString() : null;
        const em = document.getElementById("g-emoji");
        if (em && em.value.trim()) existing.emoji = em.value.trim();
        showToast("Meta actualizada");
      } else {
        const initial = Math.max(0, parseAmt(document.getElementById("g-initial").value) || 0);
        state.goals.push({
          id: uid("g"), name, target, current: initial, emoji: "🎯", color, note,
          deadline: dateVal ? new Date(dateVal + "T12:00:00").toISOString() : null,
          contributions: initial > 0 ? [{ id: uid("gc"), amount: initial, date: new Date().toISOString(), note: "Aportación inicial" }] : []
        });
        showToast("Meta creada");
      }
      saveState(); closeModal(); render();
    });
  }

  function openGoalFundModal(goalId, mode) {
    const g = state.goals.find((x) => x.id === goalId);
    if (!g) return;
    const isWithdraw = mode === "withdraw";
    const todayStr = new Date().toISOString().slice(0, 10);
    const html = `
      <div style="font-size:13px; color:var(--muted);">${escapeHtml(g.emoji)} ${escapeHtml(g.name)} · Actual: <strong class="tabular">${fmt(g.current)}</strong></div>
      <input id="gf-amount" class="input tabular" type="text" inputmode="decimal" placeholder="0,00" style="font-size:24px; font-weight:800;" />
      <input id="gf-date" class="input" type="date" value="${todayStr}" />
      <input id="gf-note" class="input" type="text" placeholder="Nota opcional" />
      <label style="display:flex; align-items:flex-start; gap:10px; font-size:13px; padding:10px 12px; border-radius:12px; background:var(--card-alt); border:1px solid var(--border); cursor:pointer;">
        <input id="gf-record-tx" type="checkbox" checked style="margin-top:2px; width:17px; height:17px; accent-color:${ACCENT_COLOR}; flex-shrink:0;" />
        <span>
          <strong style="display:block;">Reflejar en Movimientos del mes</strong>
          <span style="font-size:12px; color:var(--muted);">${isWithdraw ? "Devolverá este importe al balance del mes en la categoría Metas." : "Se restará del balance del mes actual en la categoría Metas."}</span>
        </span>
      </label>
    `;
    openModal(isWithdraw ? "Retirar fondos" : "Aportar fondos", html, () => {
      const val = parseAmt(document.getElementById("gf-amount").value);
      if (!Number.isFinite(val) || val <= 0) { showToast("Introduce un importe válido"); return; }
      const signed = isWithdraw ? -Math.min(val, g.current) : val;
      if (!signed) return;

      const dateVal = document.getElementById("gf-date").value || todayStr;
      const iso = new Date(dateVal + "T12:00:00").toISOString();
      const note = document.getElementById("gf-note").value.trim();
      const recordTx = document.getElementById("gf-record-tx").checked;

      // Ensure c-goals category exists for existing localStorage states
      if (!state.categories.some((c) => c.id === "c-goals")) {
        state.categories.push({ id: "c-goals", name: "Metas", emoji: "🎯", color: "#0F766E", kind: "both" });
      }

      const contribId = uid("gc");
      let linkedTxId = null;

      if (recordTx) {
        linkedTxId = uid("tx");
        const absAmount = Math.abs(signed);
        state.transactions.push({
          id: linkedTxId,
          title: isWithdraw ? `Retirada meta: ${g.name}` : `Meta: ${g.name}`,
          amount: absAmount,
          type: isWithdraw ? "income" : "expense",
          date: iso,
          categoryId: "c-goals",
          note: note || (isWithdraw ? "Traspaso desde meta de ahorro" : "Aportación a meta de ahorro")
        });
      }

      g.current = Math.max(0, g.current + signed);
      g.contributions = g.contributions || [];
      g.contributions.push({
        id: contribId,
        amount: signed,
        date: iso,
        note,
        ...(linkedTxId ? { transactionId: linkedTxId } : {})
      });

      saveState(); closeModal(); render();
      showToast(
        recordTx
          ? (isWithdraw ? "Retirada reflejada en Movimientos" : "Aportación descontada del mes")
          : (isWithdraw ? "Retirada registrada" : "¡Aportación añadida!")
      );
    }, "Confirmar");
  }

  function openEditContributionModal(goalId, contribId) {
    const g = state.goals.find((x) => x.id === goalId);
    if (!g) return;
    const c = (g.contributions || []).find((x) => x.id === contribId);
    if (!c) return;

    let mode = c.amount < 0 ? "withdraw" : "deposit";
    const absVal = Math.abs(Number(c.amount) || 0);
    const dateVal = String(c.date || new Date().toISOString()).slice(0, 10);
    const linkedTx = c.transactionId
      ? state.transactions.find((t) => t.id === c.transactionId)
      : null;

    function renderBody() {
      return `
        <div style="font-size:13px; color:var(--muted);">${escapeHtml(g.emoji)} ${escapeHtml(g.name)}</div>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px; background:var(--card-alt); padding:4px; border-radius:12px; border:1px solid var(--border);">
          <button type="button" data-cmode="deposit" class="btn" style="padding:8px; background:${mode === "deposit" ? "var(--card)" : "transparent"}; color:${mode === "deposit" ? INCOME_COLOR : "var(--muted)"}">Aportación (+)</button>
          <button type="button" data-cmode="withdraw" class="btn" style="padding:8px; background:${mode === "withdraw" ? "var(--card)" : "transparent"}; color:${mode === "withdraw" ? EXPENSE_COLOR : "var(--muted)"}">Retirada (−)</button>
        </div>
        <div>
          <label style="display:block; font-size:12px; color:var(--muted); margin-bottom:4px;">Importe (${state.currency})</label>
          <input id="ec-amount" class="input tabular" type="text" inputmode="decimal" value="${String(absVal).replace(".", ",")}" placeholder="0,00" style="font-size:24px; font-weight:800;" />
        </div>
        <div>
          <label style="display:block; font-size:12px; color:var(--muted); margin-bottom:4px;">Fecha</label>
          <input id="ec-date" class="input" type="date" value="${dateVal}" />
        </div>
        <input id="ec-note" class="input" type="text" value="${escapeHtml(c.note || "")}" placeholder="Nota opcional" />
        ${linkedTx ? `<div style="font-size:12px; color:var(--muted); padding:8px 10px; border-radius:10px; background:var(--card-alt); border:1px solid var(--border);">Esta aportación está vinculada a <strong>Movimientos</strong>. Al editarla o eliminarla se actualizará automáticamente.</div>` : ""}
        <button type="button" id="ec-delete" class="btn btn-danger">Eliminar aportación</button>
      `;
    }

    function wire() {
      const body = document.getElementById("modal-body");
      body.querySelectorAll("[data-cmode]").forEach((btn) => (btn.onclick = () => {
        const amt = document.getElementById("ec-amount").value;
        const dt = document.getElementById("ec-date").value;
        const nt = document.getElementById("ec-note").value;
        mode = btn.dataset.cmode;
        body.innerHTML = renderBody();
        document.getElementById("ec-amount").value = amt;
        document.getElementById("ec-date").value = dt;
        document.getElementById("ec-note").value = nt;
        wire();
      }));
      const delBtn = document.getElementById("ec-delete");
      if (delBtn) delBtn.onclick = () => {
        const oldSigned = Number(c.amount) || 0;
        g.current = Math.max(0, (Number(g.current) || 0) - oldSigned);
        g.contributions = (g.contributions || []).filter((x) => x.id !== c.id);
        if (c.transactionId) {
          state.transactions = state.transactions.filter((t) => t.id !== c.transactionId);
        }
        saveState(); closeModal(); render(); showToast("Aportación eliminada");
      };
    }

    openModal("Editar aportación", renderBody(), () => {
      const val = parseAmt(document.getElementById("ec-amount").value);
      if (!Number.isFinite(val) || val <= 0) { showToast("Introduce un importe válido"); return; }

      const newDateVal = document.getElementById("ec-date").value || dateVal;
      const iso = new Date(newDateVal + "T12:00:00").toISOString();
      const note = document.getElementById("ec-note").value.trim();
      const isWithdraw = mode === "withdraw";
      const oldSigned = Number(c.amount) || 0;
      const newSigned = isWithdraw ? -val : val;

      g.current = Math.max(0, (Number(g.current) || 0) - oldSigned + newSigned);
      c.amount = newSigned;
      c.date = iso;
      c.note = note;

      if (linkedTx) {
        linkedTx.amount = val;
        linkedTx.type = isWithdraw ? "income" : "expense";
        linkedTx.date = iso;
        linkedTx.title = isWithdraw ? `Retirada meta: ${g.name}` : `Meta: ${g.name}`;
        linkedTx.note = note || (isWithdraw ? "Traspaso desde meta de ahorro" : "Aportación a meta de ahorro");
      }

      saveState(); closeModal(); render(); showToast("Aportación actualizada");
    }, "Guardar");
    wire();
  }

  function openRecurringModal(existingId = null) {
    const existing = existingId ? state.recurring.find((r) => r.id === existingId) : null;
    const html = `
      <select id="r-type" class="select">
        <option value="expense" ${!existing || existing.type === "expense" ? "selected" : ""}>Gasto fijo / Suscripción</option>
        <option value="income" ${existing && existing.type === "income" ? "selected" : ""}>Ingreso recurrente</option>
      </select>
      <input id="r-title" class="input" type="text" value="${existing ? escapeHtml(existing.title) : ""}" placeholder="Concepto (ej. Netflix, Alquiler)" />
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
        <input id="r-amount" class="input tabular" type="text" inputmode="decimal" value="${existing ? String(existing.amount).replace(".", ",") : ""}" placeholder="Importe" />
        <select id="r-freq" class="select">
          ${["weekly", "biweekly", "monthly", "quarterly", "yearly"].map((f) => `<option value="${f}" ${(existing ? existing.frequency : "monthly") === f ? "selected" : ""}>${freqLabel(f)}</option>`).join("")}
        </select>
      </div>
      <select id="r-cat" class="select">
        ${state.categories.map((c) => `<option value="${c.id}" ${(existing ? existing.categoryId : "c-subs") === c.id ? "selected" : ""}>${escapeHtml(c.emoji)} ${escapeHtml(c.name)}</option>`).join("")}
      </select>
      <input id="r-due" class="input" type="date" value="${existing ? existing.nextDue.slice(0, 10) : new Date().toISOString().slice(0, 10)}" />
      <label style="display:flex; justify-content:space-between; align-items:center; font-size:14px;"><span>Es una suscripción</span><input id="r-sub" type="checkbox" ${!existing || existing.isSubscription ? "checked" : ""} /></label>
      <label style="display:flex; justify-content:space-between; align-items:center; font-size:14px;"><span>Activo</span><input id="r-act" type="checkbox" ${!existing || existing.active ? "checked" : ""} /></label>
      ${existing ? `<button type="button" id="r-delete" class="btn btn-danger">Eliminar recurrente</button>` : ""}
    `;
    openModal(existing ? "Editar recurrente" : "Nuevo recurrente", html, () => {
      const title = document.getElementById("r-title").value.trim();
      const amount = parseAmt(document.getElementById("r-amount").value);
      if (!title || !Number.isFinite(amount) || amount <= 0) { showToast("Revisa concepto e importe"); return; }
      const type = document.getElementById("r-type").value;
      const frequency = document.getElementById("r-freq").value;
      const categoryId = document.getElementById("r-cat").value;
      const nextDue = new Date(document.getElementById("r-due").value + "T12:00:00").toISOString();
      const isSubscription = type === "expense" && document.getElementById("r-sub").checked;
      const active = document.getElementById("r-act").checked;
      if (existing) {
        Object.assign(existing, { title, amount, type, frequency, categoryId, nextDue, isSubscription, active });
        showToast("Recurrente actualizado");
      } else {
        state.recurring.push({ id: uid("r"), title, amount, type, frequency, categoryId, nextDue, isSubscription, active });
        showToast("Recurrente añadido");
      }
      saveState(); closeModal(); render();
    });
    const del = document.getElementById("r-delete");
    if (del) del.onclick = () => {
      state.recurring = state.recurring.filter((r) => r.id !== existing.id);
      saveState(); closeModal(); render(); showToast("Recurrente eliminado");
    };
  }

  function exportCSV() {
    const header = ["Fecha", "Tipo", "Concepto", "Categoría", "Importe", "Nota"];
    const rows = state.transactions
      .slice()
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .map((t) => {
        const cat = catById(t.categoryId).name;
        const cells = [
          t.date.slice(0, 10),
          t.type === "income" ? "Ingreso" : (t.type === "transfer" ? "Traspaso" : "Gasto"),
          t.title,
          cat,
          t.amount.toFixed(2),
          t.note || ""
        ];
        return cells.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",");
      });
    const csv = "\uFEFF" + [header.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `micartera-movimientos-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast("CSV exportado");
  }

  function parseCSVLine(line) {
    const out = [];
    let cur = "";
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (inQuotes) {
        if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
        else if (ch === '"') { inQuotes = false; }
        else { cur += ch; }
      } else {
        if (ch === '"') { inQuotes = true; }
        else if (ch === ",") { out.push(cur); cur = ""; }
        else { cur += ch; }
      }
    }
    out.push(cur);
    return out;
  }

  function importCSVText(text) {
    const cleaned = String(text || "").replace(/^\uFEFF/, "");
    const lines = cleaned.split(/\r?\n/).filter((l) => l.trim().length > 0);
    if (lines.length < 2) {
      showToast("El archivo CSV está vacío o no es válido");
      return;
    }

    const existingKeys = new Set(
      state.transactions.map((t) => `${t.date.slice(0, 10)}|${t.type}|${t.title.trim().toLowerCase()}|${Number(t.amount).toFixed(2)}`)
    );

    let added = 0;
    let skipped = 0;

    for (let i = 1; i < lines.length; i++) {
      const cols = parseCSVLine(lines[i]);
      if (cols.length < 5) continue;
      const dateStr = (cols[0] || "").trim();
      const typeStr = (cols[1] || "").trim().toLowerCase();
      const title = (cols[2] || "").trim();
      const catName = (cols[3] || "").trim();
      const amount = parseAmt(cols[4]);
      const note = (cols[5] || "").trim();

      if (!title || !Number.isFinite(amount) || amount <= 0 || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
        continue;
      }

      if (typeStr.startsWith("tras") || typeStr === "transfer") { skipped++; continue; }
      const type = typeStr.startsWith("ing") || typeStr === "income" ? "income" : "expense";
      const key = `${dateStr}|${type}|${title.toLowerCase()}|${amount.toFixed(2)}`;
      if (existingKeys.has(key)) {
        skipped++;
        continue;
      }

      let cat = state.categories.find((c) => c.name.toLowerCase() === catName.toLowerCase());
      if (!cat) {
        cat = state.categories.find((c) => c.id === (type === "income" ? "c-other-i" : "c-other-e")) || state.categories[0];
      }

      state.transactions.push({
        id: uid("tx"),
        title,
        amount,
        type,
        date: new Date(dateStr + "T12:00:00").toISOString(),
        categoryId: cat ? cat.id : (type === "income" ? "c-other-i" : "c-other-e"),
        note
      });
      existingKeys.add(key);
      added++;
    }

    saveState();
    render();
    if (added > 0) {
      showToast(`${added} importados${skipped ? ` (${skipped} ya existían)` : ""}`);
    } else if (skipped > 0) {
      showToast(`Todos los movimientos (${skipped}) ya existían`);
    } else {
      showToast("No se encontraron movimientos válidos en el CSV");
    }
  }

  function openAuthModal() {
    let mode = "signin";
    function bodyHtml() {
      return `
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px; background:var(--card-alt); padding:4px; border-radius:12px; border:1px solid var(--border);">
          <button type="button" data-amode="signin" class="btn" style="padding:8px; background:${mode === "signin" ? "var(--card)" : "transparent"}; color:${mode === "signin" ? "var(--text)" : "var(--muted)"}">Iniciar sesión</button>
          <button type="button" data-amode="signup" class="btn" style="padding:8px; background:${mode === "signup" ? "var(--card)" : "transparent"}; color:${mode === "signup" ? "var(--text)" : "var(--muted)"}">Crear cuenta</button>
        </div>
        <input id="auth-email" class="input" type="email" autocomplete="email" placeholder="Correo electrónico" />
        <input id="auth-pass" class="input" type="password" autocomplete="${mode === "signin" ? "current-password" : "new-password"}" placeholder="Contraseña (mín. 6 caracteres)" />
        <div id="auth-error" class="hidden" style="font-size:12px; color:${EXPENSE_COLOR};"></div>
        ${mode === "signin" ? `<button type="button" id="auth-reset" class="link-btn" style="text-align:left; font-size:12px;">¿Olvidaste tu contraseña?</button>` : ""}
        <div style="font-size:11px; color:var(--muted);">
          Al iniciar sesión por primera vez, tus datos locales actuales se subirán automáticamente a tu cuenta en Firebase.
        </div>
      `;
    }

    function wire() {
      const body = document.getElementById("modal-body");
      body.querySelectorAll("[data-amode]").forEach((btn) => (btn.onclick = () => {
        const em = document.getElementById("auth-email").value;
        const pw = document.getElementById("auth-pass").value;
        mode = btn.dataset.amode;
        body.innerHTML = bodyHtml();
        document.getElementById("auth-email").value = em;
        document.getElementById("auth-pass").value = pw;
        document.getElementById("modal-save").textContent = mode === "signin" ? "Entrar" : "Registrar";
        wire();
      }));
      const rst = document.getElementById("auth-reset");
      if (rst) rst.onclick = async () => {
        const email = document.getElementById("auth-email").value.trim();
        if (!email) { showToast("Escribe tu correo primero"); return; }
        try {
          await window.MiCarteraCloud.resetPassword(email);
          showToast("Correo de recuperación enviado");
        } catch (err) {
          showToast("No se pudo enviar el correo");
        }
      };
    }

    openModal("Cuenta en la nube", bodyHtml(), async () => {
      const email = document.getElementById("auth-email").value.trim();
      const pass = document.getElementById("auth-pass").value;
      const errEl = document.getElementById("auth-error");
      if (!email || pass.length < 6) {
        errEl.textContent = "Introduce un correo válido y una contraseña de al menos 6 caracteres.";
        errEl.classList.remove("hidden");
        return;
      }
      errEl.classList.add("hidden");
      try {
        if (mode === "signin") {
          await window.MiCarteraCloud.signIn(email, pass);
          showToast("Sesión iniciada");
        } else {
          await window.MiCarteraCloud.signUp(email, pass);
          showToast("Cuenta creada y sincronizada");
        }
        closeModal();
      } catch (err) {
        errEl.textContent = err && err.message ? err.message : "Error de autenticación.";
        errEl.classList.remove("hidden");
      }
    }, "Entrar");
    wire();
  }

  function openBanksModal() {
    const banks = Array.isArray(state.banks) && state.banks.length ? state.banks : DEFAULT_BANKS;
    const html = `
      <div style="font-size:12px; color:var(--muted);">
        Renombra tus bancos o añade nuevos para dividir tu balance mensual. Cada gasto o ingreso se asocia al banco elegido.
      </div>
      <div id="banks-list" style="display:flex; flex-direction:column; gap:10px;">
        ${banks.map((b, i) => `
          <div data-bank-row="${b.id}" style="display:flex; align-items:center; gap:8px;">
            <input type="color" class="bank-color" value="${b.color}" style="width:38px; height:40px; border:1px solid var(--border); border-radius:10px; padding:2px; background:var(--card-alt); cursor:pointer; flex-shrink:0;" />
            <input type="text" class="input bank-name" value="${escapeHtml(b.name)}" placeholder="Banco ${i + 1}" style="flex:1; min-width:0; padding:8px 10px;" />
            ${banks.length > 1 ? `<button type="button" data-remove-bank="${b.id}" class="btn btn-danger" style="padding:8px 10px; flex-shrink:0;">✕</button>` : ""}
          </div>
        `).join("")}
      </div>
      <button type="button" id="add-bank-btn" class="btn btn-outline">+ Añadir banco</button>
    `;

    openModal("Gestionar bancos", html, () => {
      const rows = Array.from(document.querySelectorAll("#banks-list [data-bank-row]"));
      const updated = rows.map((row) => ({
        id: row.dataset.bankRow,
        name: row.querySelector(".bank-name").value.trim() || "Banco",
        color: row.querySelector(".bank-color").value || "#0D9488"
      }));
      if (!updated.length) { showToast("Debes tener al menos un banco"); return; }
      state.banks = updated;
      saveState(); closeModal(); render(); showToast("Bancos actualizados");
    }, "Guardar");

    document.querySelectorAll("[data-remove-bank]").forEach((btn) => (btn.onclick = () => {
      const id = btn.dataset.removeBank;
      if ((state.banks || []).length <= 1) { showToast("Debes mantener al menos un banco"); return; }
      const remaining = state.banks.filter((b) => b.id !== id);
      const fallbackId = remaining[0].id;
      (state.transactions || []).forEach((t) => {
        if (t.bankId === id) t.bankId = fallbackId;
        if (t.fromBankId === id) t.fromBankId = fallbackId;
        if (t.toBankId === id) t.toBankId = fallbackId;
      });
      state.banks = remaining;
      saveState();
      openBanksModal();
    }));

    document.getElementById("add-bank-btn").onclick = () => {
      const palette = ["#0D9488", "#6366F1", "#F59E0B", "#EC4899", "#0EA5E9", "#10B981"];
      const nextColor = palette[(state.banks || []).length % palette.length];
      state.banks = [...(state.banks || []), { id: uid("bank"), name: `Banco ${(state.banks || []).length + 1}`, color: nextColor }];
      saveState();
      openBanksModal();
    };
  }

  function openSettingsModal() {
    const startDay = getMonthStartDay();
    const dayOptions = Array.from({ length: 28 }, (_, i) => i + 1)
      .map((d) => `<option value="${d}" ${startDay === d ? "selected" : ""}>Día ${d}${d === 1 ? " (mes natural)" : d === 25 ? " (ideal nómina 25)" : ""}</option>`)
      .join("");
    const cloudAvailable = window.MiCarteraCloud && window.MiCarteraCloud.isReady();
    const profile = state.userProfile && typeof state.userProfile === "object" ? state.userProfile : { name: "", avatarDataUrl: "" };
    let pendingAvatar = profile.avatarDataUrl || "";
    const html = `
      <div class="card" style="background:var(--card-alt); padding:12px; display:flex; flex-direction:column; gap:10px;">
        <strong style="font-size:13px;">👋 Perfil y bienvenida</strong>
        <div style="display:flex; align-items:center; gap:12px;">
          <div id="s-avatar-preview">${avatarCircleHtml(52)}</div>
          <div style="flex:1; min-width:0; display:flex; flex-direction:column; gap:6px;">
            <input id="s-profile-name" class="input" type="text" value="${escapeHtml(profile.name || "")}" placeholder="Tu nombre (ej. Carlos)" style="padding:8px 10px;" />
            <div style="display:flex; gap:8px;">
              <button type="button" id="s-avatar-pick" class="btn btn-outline" style="padding:6px 10px; font-size:12px;">Cambiar foto</button>
              <button type="button" id="s-avatar-clear" class="btn btn-danger ${pendingAvatar ? "" : "hidden"}" style="padding:6px 10px; font-size:12px;">Quitar</button>
            </div>
            <input id="s-avatar-file" type="file" accept="image/*" class="hidden" />
          </div>
        </div>
      </div>
      <div class="card" style="background:var(--card-alt); padding:12px; display:flex; flex-direction:column; gap:8px;">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <strong style="font-size:13px;">☁️ Sincronización Firebase</strong>
          <span style="font-size:11px; font-weight:700; color:${cloudUser ? INCOME_COLOR : "var(--muted)"};">${cloudUser ? "Conectado" : (cloudAvailable ? "Sin sesión" : "Sin conexión")}</span>
        </div>
        ${cloudUser ? `
          <div style="font-size:12px; color:var(--muted);" class="truncate">${escapeHtml(cloudUser.email || "Usuario")}</div>
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
            <button type="button" id="s-cloud-sync" class="btn btn-primary" style="padding:8px; font-size:12px;">Sincronizar</button>
            <button type="button" id="s-cloud-logout" class="btn btn-outline" style="padding:8px; font-size:12px;">Cerrar sesión</button>
          </div>
        ` : `
          <div style="font-size:12px; color:var(--muted);">Guarda tus datos en la nube y sincroniza entre iPhone y ordenador.</div>
          <button type="button" id="s-cloud-login" class="btn btn-primary" style="padding:9px; font-size:13px;" ${cloudAvailable ? "" : "disabled"}>Iniciar sesión / Crear cuenta</button>
        `}
      </div>
      <div>
        <label style="display:block; font-size:12px; color:var(--muted); margin-bottom:4px;">Día de inicio del mes financiero</label>
        <select id="s-startday" class="select">
          ${dayOptions}
        </select>
        <div style="font-size:11px; color:var(--muted); margin-top:4px;">Si cobras el día 25, selecciona <strong>Día 25</strong>: los movimientos del 25 al 30/31 contarán automáticamente en el mes siguiente (ej. 25 dic – 24 ene = Enero).</div>
      </div>
      <div>
        <label style="display:block; font-size:12px; color:var(--muted); margin-bottom:4px;">Moneda principal</label>
        <select id="s-currency" class="select">
          ${CURRENCIES.map((c) => `<option value="${c.code}" ${state.currency === c.code ? "selected" : ""}>${c.name}</option>`).join("")}
        </select>
      </div>
      <div>
        <label style="display:block; font-size:12px; color:var(--muted); margin-bottom:4px;">Tema visual</label>
        <select id="s-theme" class="select">
          <option value="auto" ${state.theme === "auto" ? "selected" : ""}>Automático (sistema)</option>
          <option value="light" ${state.theme === "light" ? "selected" : ""}>Claro</option>
          <option value="dark" ${state.theme === "dark" ? "selected" : ""}>Oscuro</option>
        </select>
      </div>
      <div class="card" style="background:var(--card-alt); padding:12px; font-size:12px;">
        <strong>🔒 Privacidad 100% local</strong>
        <div style="color:var(--muted); margin-top:4px;">Tus datos se guardan exclusivamente en este dispositivo (<code style="font-size:11px;">localStorage</code>) y la app funciona sin conexión.</div>
      </div>
      <button type="button" id="s-banks" class="btn btn-outline">🏦 Gestionar bancos</button>
      <button type="button" id="s-export" class="btn btn-outline">Exportar movimientos a CSV</button>
      <button type="button" id="s-import" class="btn btn-outline">Importar movimientos desde CSV</button>
      <input id="s-import-file" type="file" accept=".csv,text/csv" class="hidden" />
      <button type="button" id="s-demo" class="btn btn-primary">Restaurar datos de ejemplo</button>
      <button type="button" id="s-clear" class="btn btn-danger">Borrar todos los datos</button>
    `;
    openModal("Ajustes", html, () => {
      const prevStart = getMonthStartDay();
      state.userProfile = {
        name: document.getElementById("s-profile-name").value.trim(),
        avatarDataUrl: pendingAvatar
      };
      state.monthStartDay = Number(document.getElementById("s-startday").value) || 1;
      state.currency = document.getElementById("s-currency").value;
      state.theme = document.getElementById("s-theme").value;
      if (state.monthStartDay !== prevStart) {
        selectedMonth = currentCycleDate();
      }
      saveState(); closeModal(); render(); showToast("Ajustes guardados");
    }, "Listo");
    const avatarInput = document.getElementById("s-avatar-file");
    const avatarClear = document.getElementById("s-avatar-clear");
    const avatarPreview = document.getElementById("s-avatar-preview");
    document.getElementById("s-avatar-pick").onclick = () => avatarInput.click();
    avatarInput.onchange = async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      try {
        pendingAvatar = await compressAvatarFile(file);
        avatarPreview.innerHTML = `<img src="${pendingAvatar}" alt="Perfil" style="width:52px; height:52px; border-radius:50%; object-fit:cover; border:2px solid var(--border); display:block;" />`;
        avatarClear.classList.remove("hidden");
      } catch (err) {
        showToast("No se pudo procesar la foto");
      }
      avatarInput.value = "";
    };
    avatarClear.onclick = () => {
      pendingAvatar = "";
      const nm = document.getElementById("s-profile-name").value.trim();
      const ch = nm ? nm.charAt(0).toUpperCase() : "👤";
      avatarPreview.innerHTML = `<div style="width:52px; height:52px; border-radius:50%; background:linear-gradient(135deg,#14b8a6,#0f766e); color:#fff; display:flex; align-items:center; justify-content:center; font-size:22px; font-weight:800;">${escapeHtml(ch)}</div>`;
      avatarClear.classList.add("hidden");
    };
    const loginBtn = document.getElementById("s-cloud-login");
    if (loginBtn) loginBtn.onclick = () => openAuthModal();
    const syncBtn = document.getElementById("s-cloud-sync");
    if (syncBtn) syncBtn.onclick = async () => {
      try {
        await window.MiCarteraCloud.saveState(cloudUser.uid, state);
        showToast("Datos sincronizados con Firebase");
      } catch (err) {
        showToast("Error al sincronizar");
      }
    };
    const logoutBtn = document.getElementById("s-cloud-logout");
    if (logoutBtn) logoutBtn.onclick = async () => {
      await window.MiCarteraCloud.signOut();
      closeModal();
      showToast("Sesión cerrada");
    };
    document.getElementById("s-banks").onclick = () => openBanksModal();
    document.getElementById("s-export").onclick = exportCSV;
    const importInput = document.getElementById("s-import-file");
    document.getElementById("s-import").onclick = () => importInput.click();
    importInput.onchange = (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        importCSVText(reader.result);
        closeModal();
      };
      reader.onerror = () => showToast("No se pudo leer el archivo");
      reader.readAsText(file, "UTF-8");
      importInput.value = "";
    };
    document.getElementById("s-demo").onclick = () => {
      const keepStartDay = getMonthStartDay();
      state = buildSeedState();
      state.monthStartDay = keepStartDay;
      selectedMonth = currentCycleDate();
      saveState(); closeModal(); render(); showToast("Datos de ejemplo restaurados");
    };
    document.getElementById("s-clear").onclick = () => {
      state.transactions = []; state.budgets = []; state.goals = []; state.recurring = [];
      saveState(); closeModal(); render(); showToast("Datos borrados");
    };
  }

  function bindContentEvents() {
    const root = document.getElementById("app-content");
    root.querySelectorAll("[data-month-delta]").forEach((btn) => (btn.onclick = () => {
      selectedMonth = new Date(selectedMonth.getFullYear(), selectedMonth.getMonth() + Number(btn.dataset.monthDelta), 1);
      selectedSliceId = null;
      render();
    }));
    root.querySelectorAll("[data-month-reset]").forEach((btn) => (btn.onclick = () => {
      selectedMonth = currentCycleDate();
      selectedSliceId = null;
      render();
    }));
    root.querySelectorAll("[data-open-settings]").forEach((btn) => (btn.onclick = () => openSettingsModal()));
    root.querySelectorAll("[data-open-banks]").forEach((btn) => (btn.onclick = () => openBanksModal()));
    root.querySelectorAll("[data-quick-add]").forEach((btn) => (btn.onclick = () => openTxModal()));
    root.querySelectorAll("[data-quick-transfer]").forEach((btn) => (btn.onclick = () => openTxModal(null, "transfer")));
    root.querySelectorAll("[data-goto]").forEach((btn) => (btn.onclick = () => {
      currentTab = btn.dataset.goto;
      selectedGoalId = null;
      render();
    }));
    root.querySelectorAll("[data-slice]").forEach((el) => (el.onclick = () => {
      const id = el.dataset.slice;
      selectedSliceId = selectedSliceId === id ? null : id;
      render();
    }));
    root.querySelectorAll("[data-clear-slice]").forEach((el) => (el.onclick = () => {
      selectedSliceId = null;
      render();
    }));
    root.querySelectorAll("[data-edit-tx]").forEach((el) => (el.onclick = () => openTxModal(el.dataset.editTx)));
    root.querySelectorAll("[data-delete-tx]").forEach((el) => (el.onclick = () => {
      state.transactions = state.transactions.filter((t) => t.id !== el.dataset.deleteTx);
      saveState(); render(); showToast("Movimiento eliminado");
    }));
    root.querySelectorAll("[data-edit-budget]").forEach((el) => (el.onclick = () => openBudgetModal(el.dataset.editBudget)));
    root.querySelectorAll("[data-delete-budget]").forEach((el) => (el.onclick = () => {
      state.budgets = state.budgets.filter((b) => b.id !== el.dataset.deleteBudget);
      saveState(); render(); showToast("Presupuesto eliminado");
    }));
    root.querySelectorAll("[data-open-goal]").forEach((el) => (el.onclick = () => { selectedGoalId = el.dataset.openGoal; render(); }));
    root.querySelectorAll("[data-close-goal]").forEach((el) => (el.onclick = () => { selectedGoalId = null; render(); }));
    root.querySelectorAll("[data-goal-fund]").forEach((el) => (el.onclick = () => openGoalFundModal(el.dataset.goalId, el.dataset.goalFund)));
    root.querySelectorAll("[data-edit-contrib]").forEach((el) => (el.onclick = () => openEditContributionModal(el.dataset.goalId, el.dataset.editContrib)));
    root.querySelectorAll("[data-delete-contrib]").forEach((el) => (el.onclick = () => {
      const g = state.goals.find((x) => x.id === el.dataset.goalId);
      if (!g) return;
      const c = (g.contributions || []).find((x) => x.id === el.dataset.deleteContrib);
      if (!c) return;
      const oldSigned = Number(c.amount) || 0;
      g.current = Math.max(0, (Number(g.current) || 0) - oldSigned);
      g.contributions = (g.contributions || []).filter((x) => x.id !== c.id);
      if (c.transactionId) {
        state.transactions = state.transactions.filter((t) => t.id !== c.transactionId);
      }
      saveState(); render(); showToast("Aportación eliminada");
    }));
    root.querySelectorAll("[data-edit-goal]").forEach((el) => (el.onclick = () => openGoalModal(el.dataset.editGoal)));
    root.querySelectorAll("[data-delete-goal]").forEach((el) => (el.onclick = () => {
      state.goals = state.goals.filter((g) => g.id !== el.dataset.deleteGoal);
      selectedGoalId = null; saveState(); render(); showToast("Meta eliminada");
    }));
    root.querySelectorAll("[data-edit-rec]").forEach((el) => (el.onclick = () => openRecurringModal(el.dataset.editRec)));
    root.querySelectorAll("[data-delete-rec]").forEach((el) => (el.onclick = () => {
      state.recurring = state.recurring.filter((r) => r.id !== el.dataset.deleteRec);
      saveState(); render(); showToast("Recurrente eliminado");
    }));
    root.querySelectorAll("[data-record-rec]").forEach((el) => (el.onclick = () => {
      const r = state.recurring.find((x) => x.id === el.dataset.recordRec);
      if (!r) return;
      state.transactions.push({ id: uid("tx"), title: r.title, amount: r.amount, type: r.type, date: new Date().toISOString(), categoryId: r.categoryId, note: "Pago recurrente" });
      const next = new Date(r.nextDue);
      if (r.frequency === "weekly") next.setDate(next.getDate() + 7);
      else if (r.frequency === "biweekly") next.setDate(next.getDate() + 14);
      else if (r.frequency === "quarterly") next.setMonth(next.getMonth() + 3);
      else if (r.frequency === "yearly") next.setFullYear(next.getFullYear() + 1);
      else next.setMonth(next.getMonth() + 1);
      r.nextDue = next.toISOString();
      saveState(); render(); showToast(`"${r.title}" registrado hoy`);
    }));

    root.querySelectorAll("[data-open-salud-sim]").forEach((el) => (el.onclick = () => {
      if (!window.MiCarteraSalud) return;
      window.MiCarteraSalud.openSimulatorModal({
        state,
        selectedMonth,
        helpers: { isSameMonth, catById, monthlyFactor, fmt, fmtCompact, parseAmt },
        openModal,
        closeModal,
        saveState,
        render,
        showToast
      });
    }));
    root.querySelectorAll("[data-reset-salud]").forEach((el) => (el.onclick = () => {
      state.healthConfig = {};
      saveState(); render(); showToast("Datos automáticos restaurados");
    }));
    root.querySelectorAll("[data-edit-savings]").forEach((el) => (el.onclick = () => openSavingsAccountModal()));
    root.querySelectorAll("[data-open-asset]").forEach((el) => (el.onclick = () => { selectedAssetId = el.dataset.openAsset; render(); }));
    root.querySelectorAll("[data-close-asset]").forEach((el) => (el.onclick = () => { selectedAssetId = null; render(); }));
    root.querySelectorAll("[data-update-asset]").forEach((el) => (el.onclick = () => openAssetUpdateModal(el.dataset.updateAsset)));
    root.querySelectorAll("[data-edit-asset]").forEach((el) => (el.onclick = () => openAssetModal(el.dataset.editAsset)));
    root.querySelectorAll("[data-delete-asset]").forEach((el) => (el.onclick = () => {
      state.assets = (state.assets || []).filter((a) => a.id !== el.dataset.deleteAsset);
      selectedAssetId = null; saveState(); render(); showToast("Activo eliminado");
    }));

    const searchEl = document.getElementById("tx-search");
    if (searchEl) searchEl.oninput = (e) => {
      txSearch = e.target.value;
      render();
      const s = document.getElementById("tx-search");
      if (s) { s.focus(); s.setSelectionRange(s.value.length, s.value.length); }
    };
    root.querySelectorAll("[data-tx-type]").forEach((btn) => (btn.onclick = () => { txTypeFilter = btn.dataset.txType; render(); }));
    const catSel = document.getElementById("tx-cat-filter");
    if (catSel) catSel.onchange = (e) => { txCatFilter = e.target.value; render(); };

    initSwipeHandlers(root);
  }

  function closeAllSwipes(root, except = null) {
    root.querySelectorAll(".swipe-wrap.is-open").forEach((w) => {
      if (w !== except) {
        w.classList.remove("is-open");
        const c = w.querySelector(".swipe-content");
        if (c) c.style.transform = "";
      }
    });
  }

  function initSwipeHandlers(root) {
    const MAX_OPEN = 136;
    const THRESHOLD = 48;

    root.querySelectorAll(".swipe-wrap").forEach((wrap) => {
      const content = wrap.querySelector(".swipe-content");
      if (!content) return;

      let startX = 0;
      let startY = 0;
      let baseOffset = 0;
      let currentX = 0;
      let dragging = false;
      let lockedHorizontal = false;
      let lockedVertical = false;
      let moved = false;

      function onStart(clientX, clientY) {
        startX = clientX;
        startY = clientY;
        baseOffset = wrap.classList.contains("is-open") ? -MAX_OPEN : 0;
        currentX = baseOffset;
        dragging = true;
        lockedHorizontal = false;
        lockedVertical = false;
        moved = false;
      }

      function onMove(clientX, clientY, e) {
        if (!dragging) return;
        const dx = clientX - startX;
        const dy = clientY - startY;

        if (!lockedHorizontal && !lockedVertical) {
          if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy) + 2) {
            lockedHorizontal = true;
            closeAllSwipes(root, wrap);
            content.classList.add("dragging");
          } else if (Math.abs(dy) > 8) {
            lockedVertical = true;
            return;
          } else {
            return;
          }
        }

        if (lockedVertical) return;
        if (e && e.cancelable) e.preventDefault();
        moved = true;
        let next = baseOffset + dx;
        if (next > 0) next = next * 0.2;
        if (next < -MAX_OPEN) next = -MAX_OPEN + (next + MAX_OPEN) * 0.25;
        currentX = next;
        content.style.transform = `translate3d(${next}px, 0, 0)`;
      }

      function onEnd() {
        if (!dragging) return;
        dragging = false;
        content.classList.remove("dragging");
        if (!lockedHorizontal) return;

        content.style.transform = "";
        if (currentX < -THRESHOLD) {
          wrap.classList.add("is-open");
        } else {
          wrap.classList.remove("is-open");
        }

        if (moved) {
          wrap.dataset.wasSwiping = "1";
          setTimeout(() => { delete wrap.dataset.wasSwiping; }, 120);
        }
      }

      content.addEventListener("click", (e) => {
        if (wrap.dataset.wasSwiping) {
          e.preventDefault();
          e.stopPropagation();
          return;
        }
        if (wrap.classList.contains("is-open")) {
          e.preventDefault();
          e.stopPropagation();
          wrap.classList.remove("is-open");
          content.style.transform = "";
        }
      }, true);

      // Touch (iPhone / Android)
      content.addEventListener("touchstart", (e) => {
        if (e.touches.length !== 1) return;
        onStart(e.touches[0].clientX, e.touches[0].clientY);
      }, { passive: true });
      content.addEventListener("touchmove", (e) => {
        if (e.touches.length !== 1) return;
        onMove(e.touches[0].clientX, e.touches[0].clientY, e);
      }, { passive: false });
      content.addEventListener("touchend", onEnd);
      content.addEventListener("touchcancel", onEnd);

      // Mouse drag (Desktop)
      content.addEventListener("mousedown", (e) => {
        if (e.button !== 0) return;
        onStart(e.clientX, e.clientY);
        const moveFn = (ev) => onMove(ev.clientX, ev.clientY, ev);
        const upFn = () => {
          onEnd();
          window.removeEventListener("mousemove", moveFn);
          window.removeEventListener("mouseup", upFn);
        };
        window.addEventListener("mousemove", moveFn);
        window.addEventListener("mouseup", upFn);
      });
    });
  }

  function openSavingsAccountModal() {
    const acc = state.savingsAccount || { name: "Cuenta de ahorro", initialBalance: 0 };
    const netCashflow = (state.transactions || []).reduce((s, t) => s + txSignedCashflow(t), 0);
    const html = `
      <div>
        <label style="display:block; font-size:12px; color:var(--muted); margin-bottom:4px;">Nombre de la cuenta</label>
        <input id="sa-name" class="input" type="text" value="${escapeHtml(acc.name || "Cuenta de ahorro")}" placeholder="Cuenta de ahorro" />
      </div>
      <div>
        <label style="display:block; font-size:12px; color:var(--muted); margin-bottom:4px;">Ahorros en el banco (${state.currency})</label>
        <input id="sa-initial" class="input tabular" type="text" inputmode="decimal" value="${String(acc.initialBalance || 0).replace(".", ",")}" placeholder="0,00" style="font-size:24px; font-weight:800;" />
        <div style="font-size:12px; color:var(--muted); margin-top:6px;">
          A este saldo se le suma automáticamente el balance acumulado de tus movimientos (actualmente <strong class="tabular" style="color:${netCashflow >= 0 ? INCOME_COLOR : EXPENSE_COLOR}">${fmt(netCashflow, true)}</strong>). Si es positivo suma; si es negativo resta.
        </div>
      </div>
    `;
    openModal("Cuenta de ahorro", html, () => {
      const name = document.getElementById("sa-name").value.trim() || "Cuenta de ahorro";
      const initVal = parseAmt(document.getElementById("sa-initial").value);
      if (!Number.isFinite(initVal)) {
        showToast("Introduce un saldo válido");
        return;
      }
      state.savingsAccount = { name, initialBalance: initVal };
      saveState(); closeModal(); render(); showToast("Cuenta de ahorro actualizada");
    }, "Guardar");
  }

  function openAssetUpdateModal(assetId) {
    const a = (state.assets || []).find((x) => x.id === assetId);
    if (!a) return;
    const todayStr = new Date().toISOString().slice(0, 10);
    const html = `
      <div style="font-size:13px; color:var(--muted);">${escapeHtml(a.emoji)} ${escapeHtml(a.name)} · Actual: <strong class="tabular">${fmt(a.currentValue)}</strong></div>
      <div>
        <label style="display:block; font-size:12px; color:var(--muted); margin-bottom:4px;">Nuevo valor (${state.currency})</label>
        <input id="au-value" class="input tabular" type="text" inputmode="decimal" value="${String(a.currentValue).replace(".", ",")}" placeholder="0,00" style="font-size:24px; font-weight:800;" />
      </div>
      <div>
        <label style="display:block; font-size:12px; color:var(--muted); margin-bottom:4px;">Fecha de valoración</label>
        <input id="au-date" class="input" type="date" value="${todayStr}" />
      </div>
      <input id="au-note" class="input" type="text" placeholder="Nota opcional (ej. Cierre diciembre)" />
    `;
    openModal("Actualizar valor", html, () => {
      const val = parseAmt(document.getElementById("au-value").value);
      if (!Number.isFinite(val) || val < 0) { showToast("Introduce un valor válido"); return; }
      const dateVal = document.getElementById("au-date").value || todayStr;
      const monthKey = dateVal.slice(0, 7);
      const iso = new Date(dateVal + "T12:00:00").toISOString();
      const note = document.getElementById("au-note").value.trim();

      a.history = Array.isArray(a.history) ? a.history : [];
      const existingSnap = a.history.find((h) => String(h.date || "").slice(0, 7) === monthKey);
      if (existingSnap) {
        existingSnap.value = val;
        existingSnap.date = iso;
        existingSnap.note = note || existingSnap.note;
      } else {
        a.history.push({ id: uid("ah"), date: iso, value: val, note });
      }
      a.history.sort((x, y) => String(x.date).localeCompare(String(y.date)));
      const latest = a.history[a.history.length - 1];
      a.currentValue = latest ? latest.value : val;

      saveState(); closeModal(); render(); showToast("Valor mensual actualizado");
    }, "Guardar");
  }

  function openAssetModal(existingId = null) {
    const existing = existingId ? (state.assets || []).find((x) => x.id === existingId) : null;
    const html = `
      <select id="a-type" class="select">
        <option value="pension" ${!existing || existing.type === "pension" ? "selected" : ""}>Plan de pensiones</option>
        <option value="etf" ${existing && existing.type === "etf" ? "selected" : ""}>ETF / Inversión</option>
        <option value="other" ${existing && existing.type === "other" ? "selected" : ""}>Otro activo</option>
      </select>
      <input id="a-name" class="input" type="text" value="${existing ? escapeHtml(existing.name) : ""}" placeholder="Nombre (ej. Plan pensiones, MSCI World)" />
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
        <div>
          <label style="display:block; font-size:12px; color:var(--muted); margin-bottom:4px;">Valor actual</label>
          <input id="a-current" class="input tabular" type="text" inputmode="decimal" value="${existing ? String(existing.currentValue).replace(".", ",") : ""}" placeholder="0,00" />
        </div>
        <div>
          <label style="display:block; font-size:12px; color:var(--muted); margin-bottom:4px;">Capital inicial</label>
          <input id="a-initial" class="input tabular" type="text" inputmode="decimal" value="${existing ? String(existing.initialValue).replace(".", ",") : ""}" placeholder="0,00" />
        </div>
      </div>
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
        <div>
          <label style="display:block; font-size:12px; color:var(--muted); margin-bottom:4px;">Emoji</label>
          <input id="a-emoji" class="input" type="text" value="${existing ? escapeHtml(existing.emoji) : "📈"}" style="text-align:center;" />
        </div>
        <div>
          <label style="display:block; font-size:12px; color:var(--muted); margin-bottom:4px;">Color</label>
          <input id="a-color" class="input" type="color" value="${existing ? existing.color : "#00A878"}" style="height:44px; padding:4px;" />
        </div>
      </div>
      <input id="a-note" class="input" type="text" value="${existing ? escapeHtml(existing.note || "") : ""}" placeholder="Nota opcional" />
    `;
    openModal(existing ? "Editar activo" : "Nuevo activo", html, () => {
      const name = document.getElementById("a-name").value.trim();
      const currentValue = parseAmt(document.getElementById("a-current").value);
      const initialValue = parseAmt(document.getElementById("a-initial").value);
      if (!name || !Number.isFinite(currentValue) || currentValue < 0) {
        showToast("Introduce un nombre y un valor válido");
        return;
      }
      const initVal = Number.isFinite(initialValue) && initialValue >= 0 ? initialValue : currentValue;
      const type = document.getElementById("a-type").value;
      const emoji = document.getElementById("a-emoji").value.trim() || (type === "pension" ? "🏛️" : "📈");
      const color = document.getElementById("a-color").value || "#00A878";
      const note = document.getElementById("a-note").value.trim();

      state.assets = Array.isArray(state.assets) ? state.assets : [];
      if (existing) {
        Object.assign(existing, { name, type, currentValue, initialValue: initVal, emoji, color, note });
        showToast("Activo actualizado");
      } else {
        state.assets.push({
          id: uid("a"),
          name, type, currentValue, initialValue: initVal, emoji, color, note,
          history: [{ id: uid("ah"), date: new Date().toISOString(), value: currentValue, note: "Valor inicial" }]
        });
        showToast("Activo añadido");
      }
      saveState(); closeModal(); render();
    });
  }

  // Static navigation
  document.querySelectorAll(".tab-btn").forEach((btn) => (btn.onclick = () => {
    currentTab = btn.dataset.tab;
    selectedGoalId = null;
    selectedAssetId = null;
    render();
  }));
  const navSettingsBtn = document.getElementById("nav-settings-btn");
  if (navSettingsBtn) navSettingsBtn.onclick = openSettingsModal;
  document.getElementById("nav-add-btn").onclick = () => {
    if (currentTab === "budgets") openBudgetModal();
    else if (currentTab === "goals") openGoalModal();
    else if (currentTab === "recurring") openRecurringModal();
    else if (currentTab === "patrimonio") openAssetModal();
    else if (currentTab === "salud" && window.MiCarteraSalud) {
      window.MiCarteraSalud.openSimulatorModal({
        state,
        selectedMonth,
        helpers: { isSameMonth, catById, monthlyFactor, fmt, fmtCompact, parseAmt },
        openModal,
        closeModal,
        saveState,
        render,
        showToast
      });
    }
    else openTxModal();
  };
  document.getElementById("modal-cancel").onclick = closeModal;
  document.getElementById("modal-save").onclick = () => { if (activeModalSave) activeModalSave(); };
  document.getElementById("modal-root").onclick = (e) => { if (e.target.id === "modal-root") closeModal(); };

  // PWA Service Worker & Install prompt
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    });
  }

  const installBtn = document.getElementById("install-pwa-btn");
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    installBtn.classList.remove("hidden");
  });
  installBtn.onclick = async () => {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    installBtn.classList.add("hidden");
  };

  function initFirebaseSync() {
    if (!window.MiCarteraCloud || !window.MiCarteraCloud.isReady()) return;
    window.MiCarteraCloud.onAuthChange(async (user) => {
      cloudUser = user || null;
      if (!cloudUser) {
        render();
        return;
      }
      try {
        const remote = await window.MiCarteraCloud.loadState(cloudUser.uid);
        if (remote) {
          cloudApplyingRemote = true;
          state = normalizeState(remote);
          selectedMonth = currentCycleDate();
          try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
          cloudApplyingRemote = false;
          render();
          showToast("Datos cargados desde Firebase");
        } else {
          // First sign-in: migrate existing localStorage data to Firestore
          await window.MiCarteraCloud.saveState(cloudUser.uid, state);
          showToast("Datos locales migrados a Firebase");
        }
        window.MiCarteraCloud.subscribeState(cloudUser.uid, (remoteData) => {
          cloudApplyingRemote = true;
          state = normalizeState(remoteData);
          try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
          cloudApplyingRemote = false;
          render();
        });
      } catch (err) {
        console.warn("Firebase sync init error:", err);
        showToast("No se pudo sincronizar con Firebase");
      }
    });
  }

  function initModalSwipeToClose() {
    const modalRoot = document.getElementById("modal-root");
    const modalSheet = document.getElementById("modal-sheet");
    const modalBody = document.getElementById("modal-body");
    if (!modalRoot || !modalSheet || !modalBody) return;

    let startY = 0;
    let startTime = 0;
    let currentDy = 0;
    let dragging = false;
    let fromBody = false;

    function canStart(target) {
      if (target.closest("input, select, textarea, button")) return false;
      if (target.closest(".modal-grabber-wrap, .modal-header")) {
        fromBody = false;
        return true;
      }
      if (target.closest(".modal-body") && modalBody.scrollTop <= 0) {
        fromBody = true;
        return true;
      }
      return false;
    }

    function onStart(clientY, target) {
      if (!canStart(target)) return;
      startY = clientY;
      startTime = Date.now();
      currentDy = 0;
      dragging = true;
    }

    function onMove(clientY, e) {
      if (!dragging) return;
      const dy = clientY - startY;
      if (dy <= 0) {
        if (fromBody) {
          dragging = false;
          modalSheet.classList.remove("dragging");
          modalSheet.style.transform = "";
          modalRoot.style.backgroundColor = "";
        }
        return;
      }
      if (fromBody && modalBody.scrollTop > 0) {
        dragging = false;
        modalSheet.classList.remove("dragging");
        modalSheet.style.transform = "";
        modalRoot.style.backgroundColor = "";
        return;
      }
      if (e && e.cancelable) e.preventDefault();
      currentDy = dy;
      modalSheet.classList.add("dragging");
      modalSheet.style.transform = `translate3d(0, ${dy}px, 0)`;
      const fade = Math.max(0.12, 0.48 - dy / 520);
      modalRoot.style.backgroundColor = `rgba(0, 0, 0, ${fade.toFixed(3)})`;
    }

    function onEnd() {
      if (!dragging) return;
      dragging = false;
      modalSheet.classList.remove("dragging");
      const elapsed = Math.max(1, Date.now() - startTime);
      const velocity = currentDy / elapsed;
      if (currentDy > 95 || (currentDy > 50 && velocity > 0.35)) {
        closeModal();
      } else {
        modalSheet.style.transform = "";
        modalRoot.style.backgroundColor = "";
      }
      currentDy = 0;
    }

    modalSheet.addEventListener("touchstart", (e) => {
      if (e.touches.length !== 1) return;
      onStart(e.touches[0].clientY, e.target);
    }, { passive: true });
    modalSheet.addEventListener("touchmove", (e) => {
      if (e.touches.length !== 1) return;
      onMove(e.touches[0].clientY, e);
    }, { passive: false });
    modalSheet.addEventListener("touchend", onEnd);
    modalSheet.addEventListener("touchcancel", onEnd);

    modalSheet.addEventListener("mousedown", (e) => {
      if (e.button !== 0) return;
      onStart(e.clientY, e.target);
      if (!dragging) return;
      const moveFn = (ev) => onMove(ev.clientY, ev);
      const upFn = () => {
        onEnd();
        window.removeEventListener("mousemove", moveFn);
        window.removeEventListener("mouseup", upFn);
      };
      window.addEventListener("mousemove", moveFn);
      window.addEventListener("mouseup", upFn);
    });
  }

  initModalSwipeToClose();
  render();
  initFirebaseSync();
})();
