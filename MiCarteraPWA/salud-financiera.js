(() => {
  const ESSENTIAL_CATEGORY_IDS = new Set(["c-home", "c-util", "c-food", "c-car", "c-health"]);
  const ESSENTIAL_NAMES = ["vivienda", "hogar", "alquiler", "parking", "garaje", "suministros", "alimentación", "alimentacion", "supermercado", "transporte", "salud"];
  const ESSENTIAL_TITLE_KEYWORDS = [
    "alquiler", "parking", "garaje", "suministros", "internet", "fibra", "luz", "agua", "gas",
    "comunidad", "supermercado", "alimentación", "alimentacion", "comida",
    "seguro hogar", "seguro coche", "seguro salud", "seguro médico", "seguro medico"
  ];
  const DEBT_CATEGORY_IDS = new Set(["c-debt"]);
  const DEBT_CAT_NAMES = ["préstamo", "prestamo", "deuda", "financiación", "financiacion", "hipoteca", "cuota"];
  const DEBT_TITLE_KEYWORDS = [
    "cuota vehículo", "cuota vehiculo", "cuota coche", "préstamo", "prestamo",
    "financiación", "financiacion", "hipoteca", "leasing", "renting"
  ];
  const SAVINGS_CATEGORY_IDS = new Set(["c-goals", "c-inv", "c-savings"]);
  const SAVINGS_CAT_NAMES = ["ahorro", "inversión", "inversion", "etf", "pensión", "pension", "meta"];
  const SAVINGS_TITLE_KEYWORDS = ["etf", "plan de pensiones", "pensiones", "ahorro", "indexado", "inversión", "inversion", "aportación"];

  const INCOME_COLOR = "#00A878";
  const EXPENSE_COLOR = "#F43F5E";
  const WARNING_COLOR = "#F59E0B";
  const ACCENT_COLOR = "#0D9488";
  const MUTED_COLOR = "#64748B";

  function safeNum(val, fallback = 0) {
    const n = Number(val);
    return Number.isFinite(n) ? n : fallback;
  }

  function safeOptionalNum(val) {
    if (val === null || val === undefined || val === "") return null;
    const n = Number(val);
    return Number.isFinite(n) ? n : null;
  }

  function matchesAnyKeyword(text, keywords) {
    const s = String(text || "").toLowerCase();
    if (!s) return false;
    return keywords.some((k) => {
      if (k.length <= 4) {
        const escaped = k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        return new RegExp(`(^|[^a-z0-9áéíóúüñ])${escaped}($|[^a-z0-9áéíóúüñ])`, "i").test(s);
      }
      return s.includes(k);
    });
  }

  function isDebtItem(item, cat) {
    if (cat && DEBT_CATEGORY_IDS.has(cat.id)) return true;
    if (matchesAnyKeyword(cat && cat.name, DEBT_CAT_NAMES)) return true;
    return matchesAnyKeyword(item && item.title, DEBT_TITLE_KEYWORDS);
  }

  function isSavingsInvItem(item, cat) {
    if (cat && SAVINGS_CATEGORY_IDS.has(cat.id)) return true;
    if (matchesAnyKeyword(cat && cat.name, SAVINGS_CAT_NAMES)) return true;
    return matchesAnyKeyword(item && item.title, SAVINGS_TITLE_KEYWORDS);
  }

  function isEssentialItem(item, cat) {
    if (isDebtItem(item, cat) || isSavingsInvItem(item, cat)) return false;
    if (cat && ESSENTIAL_CATEGORY_IDS.has(cat.id)) return true;
    if (matchesAnyKeyword(cat && cat.name, ESSENTIAL_NAMES)) return true;
    return matchesAnyKeyword(item && item.title, ESSENTIAL_TITLE_KEYWORDS);
  }

  function findHistoricalInvested12mAgo(assets) {
    const cutoff = new Date();
    cutoff.setMonth(cutoff.getMonth() - 11);
    const cutoffKey = cutoff.toISOString().slice(0, 7);

    let hasAnyOld = false;
    let total = 0;
    (assets || []).forEach((a) => {
      const oldEntries = (a.history || [])
        .filter((h) => String(h.date || "").slice(0, 7) <= cutoffKey)
        .sort((x, y) => String(y.date).localeCompare(String(x.date)));
      if (oldEntries.length) {
        hasAnyOld = true;
        total += safeNum(oldEntries[0].value, 0);
      }
    });
    return hasAnyOld ? total : null;
  }

  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /**
   * 1. DATA MODEL: Derives financial health inputs from MiCartera state,
   *    respecting any user-configured overrides in `state.healthConfig`.
   */
  function deriveInputs(state, selectedMonth, helpers) {
    const { isSameMonth, catById, monthlyFactor } = helpers;
    const monthTxs = (state.transactions || []).filter((t) => isSameMonth(t.date, selectedMonth));
    const allTxs = state.transactions || [];
    const recurring = (state.recurring || []).filter((r) => r.active !== false);
    const assets = state.assets || [];

    const toRecLine = (r) => {
      const cat = catById(r.categoryId);
      return {
        title: r.title || "Sin título",
        source: "Fijo",
        catName: cat ? cat.name : "Sin cat.",
        amount: safeNum(r.amount) * monthlyFactor(r.frequency)
      };
    };
    const toTxLine = (t) => {
      const cat = catById(t.categoryId);
      return {
        title: t.title || "Sin título",
        source: "Movim.",
        catName: cat ? cat.name : "Sin cat.",
        amount: safeNum(t.amount)
      };
    };

    // Ingresos netos mensuales: prioridad a ingresos recurrentes activos en Fijos
    const recIncomeItems = recurring.filter((r) => r.type === "income");
    let incomeLines = recIncomeItems.map(toRecLine);
    let autoIncome = incomeLines.reduce((s, x) => s + x.amount, 0);
    if (autoIncome <= 0) {
      incomeLines = monthTxs.filter((t) => t.type === "income").map(toTxLine);
      autoIncome = incomeLines.reduce((s, x) => s + x.amount, 0);
    }

    // Cuotas de deuda mensual: prioridad a Fijos (categoría "Préstamos / Deuda" o palabras clave)
    const recDebtItems = recurring.filter((r) => r.type === "expense" && isDebtItem(r, catById(r.categoryId)));
    let debtLines = recDebtItems.map(toRecLine);
    let autoDebtMonthly = debtLines.reduce((s, x) => s + x.amount, 0);
    if (autoDebtMonthly <= 0) {
      debtLines = monthTxs
        .filter((t) => t.type === "expense" && isDebtItem(t, catById(t.categoryId)))
        .map(toTxLine);
      autoDebtMonthly = debtLines.reduce((s, x) => s + x.amount, 0);
    }

    // Gastos fijos esenciales: suma todos los fijos esenciales activos (alquiler, parking, suministros...)
    // + movimientos esenciales de categorías que NO tengan ya un gasto fijo activo (ej. supermercado variable)
    const recEssentialItems = recurring.filter(
      (r) => r.type === "expense" && isEssentialItem(r, catById(r.categoryId))
    );
    const recEssentialCatIds = new Set(recEssentialItems.map((r) => r.categoryId));
    const txEssentialItems = monthTxs.filter((t) => {
      if (t.type !== "expense") return false;
      if (recEssentialCatIds.has(t.categoryId)) return false;
      return isEssentialItem(t, catById(t.categoryId));
    });
    const essentialLines = [...recEssentialItems.map(toRecLine), ...txEssentialItems.map(toTxLine)];
    const autoEssentials = essentialLines.reduce((s, x) => s + x.amount, 0);

    // Ahorro / inversión mensual: fijos activos de ahorro/ETF/pensión/metas
    // + movimientos del mes en categorías de ahorro/inversión/metas sin fijo en esa categoría
    const recSavingsItems = recurring.filter(
      (r) => r.type === "expense" && isSavingsInvItem(r, catById(r.categoryId))
    );
    const recSavingsCatIds = new Set(recSavingsItems.map((r) => r.categoryId));
    const txSavingsItems = monthTxs.filter((t) => {
      if (t.type !== "expense") return false;
      if (recSavingsCatIds.has(t.categoryId)) return false;
      return isSavingsInvItem(t, catById(t.categoryId));
    });
    const savingsLines = [...recSavingsItems.map(toRecLine), ...txSavingsItems.map(toTxLine)];
    const autoSavingsInv = savingsLines.reduce((s, x) => s + x.amount, 0);

    // Otros gastos fijos activos NO clasificados como esenciales, deuda ni ahorro (ej. Netflix, Spotify...)
    const matchedRecSet = new Set([...recDebtItems, ...recEssentialItems, ...recSavingsItems]);
    const otherFixedLines = recurring
      .filter((r) => r.type === "expense" && !matchedRecSet.has(r))
      .map(toRecLine);

    // Fondo de emergencia líquido: saldo bancario + balance neto acumulado
    const netCashflow = allTxs.reduce((s, t) => s + (t.type === "income" ? safeNum(t.amount) : (t.type === "expense" ? -safeNum(t.amount) : 0)), 0);
    const bankInit = safeNum((state.savingsAccount || {}).initialBalance, 0);
    const autoLiquid = Math.max(0, bankInit + netCashflow);

    // Patrimonio invertido acumulado
    const autoInvested = assets.reduce((s, a) => s + safeNum(a.currentValue), 0);

    // Histórico 12 meses atrás si existe en activos
    const autoPrev12m = findHistoricalInvested12mAgo(assets);

    const cfg = state.healthConfig && typeof state.healthConfig === "object" ? state.healthConfig : {};

    const autoValues = {
      ingresosNetosMensuales: Math.max(0, autoIncome),
      gastosFijosEsenciales: Math.max(0, autoEssentials),
      cuotasDeudaMensual: Math.max(0, autoDebtMonthly),
      ahorroInversionMensual: Math.max(0, autoSavingsInv),
      fondoEmergenciaLiquido: Math.max(0, autoLiquid),
      patrimonioInvertido: Math.max(0, autoInvested),
      deudaPendienteTotal: null,
      patrimonioNetoHace12Meses: autoPrev12m
    };

    const pick = (key) => {
      const ov = safeOptionalNum(cfg[key]);
      return ov !== null ? ov : autoValues[key];
    };

    const isOverridden = (key) => safeOptionalNum(cfg[key]) !== null;

    const inputs = {
      ingresosNetosMensuales: Math.max(0, pick("ingresosNetosMensuales")),
      gastosFijosEsenciales: Math.max(0, pick("gastosFijosEsenciales")),
      cuotasDeudaMensual: Math.max(0, pick("cuotasDeudaMensual")),
      ahorroInversionMensual: Math.max(0, pick("ahorroInversionMensual")),
      fondoEmergenciaLiquido: Math.max(0, pick("fondoEmergenciaLiquido")),
      patrimonioInvertido: Math.max(0, pick("patrimonioInvertido")),
      deudaPendienteTotal: pick("deudaPendienteTotal"),
      patrimonioNetoHace12Meses: pick("patrimonioNetoHace12Meses")
    };

    return {
      inputs,
      autoValues,
      breakdown: {
        income: incomeLines,
        essentials: essentialLines,
        debt: debtLines,
        savings: savingsLines,
        otherFixed: otherFixedLines,
        overrides: {
          income: isOverridden("ingresosNetosMensuales"),
          essentials: isOverridden("gastosFijosEsenciales"),
          debt: isOverridden("cuotasDeudaMensual"),
          savings: isOverridden("ahorroInversionMensual")
        }
      },
      hasOverrides: Object.keys(cfg).some((k) => safeOptionalNum(cfg[k]) !== null)
    };
  }

  /**
   * 2. CALCULATION ENGINE: Computes all 5 scored indicators + free cash flow,
   *    always protected against division by zero.
   */
  function calculate(inputs) {
    const income = Math.max(0, safeNum(inputs.ingresosNetosMensuales));
    const essentials = Math.max(0, safeNum(inputs.gastosFijosEsenciales));
    const debtMonthly = Math.max(0, safeNum(inputs.cuotasDeudaMensual));
    const savingsInv = Math.max(0, safeNum(inputs.ahorroInversionMensual));
    const liquid = Math.max(0, safeNum(inputs.fondoEmergenciaLiquido));
    const invested = Math.max(0, safeNum(inputs.patrimonioInvertido));
    const debtTotal = Math.max(0, safeNum(inputs.deudaPendienteTotal, 0));
    const prevNet12m = safeOptionalNum(inputs.patrimonioNetoHace12Meses);

    const committedMonthly = essentials + debtMonthly;

    // 1. Tasa de ahorro / inversión (>= 20%)
    const savingsRate = income > 0 ? (savingsInv / income) * 100 : 0;
    const savingsMissing = Math.max(0, income * 0.2 - savingsInv);
    const savingsPass = income > 0 && savingsRate >= 20;
    const savingsStatus = income <= 0 ? "pending" : (savingsPass ? "ok" : (savingsRate >= 12 ? "warn" : "bad"));

    // 2. Fondo de emergencia en meses (>= 3 meses; ideal 6 meses)
    const emergencyMonths = committedMonthly > 0 ? liquid / committedMonthly : 0;
    const emergencyTarget6m = committedMonthly * 6;
    const emergencySurplus = committedMonthly > 0 ? liquid - emergencyTarget6m : 0;
    const emergencyPass = committedMonthly > 0 && emergencyMonths >= 3;
    const emergencyStatus = committedMonthly <= 0 ? "pending" : (emergencyPass ? "ok" : (emergencyMonths >= 1.5 ? "warn" : "bad"));

    // 3. Ratio de endeudamiento (<= 35%)
    const debtRatio = income > 0 ? (debtMonthly / income) * 100 : 0;
    const debtPass = income > 0 ? debtRatio <= 35 : debtMonthly === 0;
    const debtStatus = income <= 0 ? (debtMonthly === 0 ? "ok" : "bad") : (debtPass ? "ok" : (debtRatio <= 45 ? "warn" : "bad"));

    // 4. Gastos fijos esenciales (<= 50%)
    const essentialsRatio = income > 0 ? (essentials / income) * 100 : 0;
    const combinedRatio = income > 0 ? (committedMonthly / income) * 100 : 0;
    const essentialsPass = income > 0 && essentialsRatio <= 50;
    const essentialsStatus = income <= 0 ? "pending" : (essentialsPass ? "ok" : (essentialsRatio <= 60 ? "warn" : "bad"));

    // 5. Patrimonio neto y tendencia interanual
    const netWorth = (liquid + invested) - debtTotal;
    const hasNetWorthHistory = prevNet12m !== null;
    const netWorthDelta = hasNetWorthHistory ? netWorth - prevNet12m : null;
    const netWorthDeltaPct = hasNetWorthHistory && Math.abs(prevNet12m) > 0
      ? (netWorthDelta / Math.abs(prevNet12m)) * 100
      : null;
    const netWorthPass = hasNetWorthHistory ? netWorth > prevNet12m : null;
    const netWorthStatus = !hasNetWorthHistory ? "pending" : (netWorthPass ? "ok" : (netWorth === prevNet12m ? "warn" : "bad"));

    // 6. Flujo de caja libre (margen no asignado)
    const freeCashFlow = income - essentials - debtMonthly - savingsInv;

    // Puntuación global sobre 4 o 5
    let score = 0;
    let maxScore = 4;
    if (savingsPass) score++;
    if (emergencyPass) score++;
    if (debtPass) score++;
    if (essentialsPass) score++;
    if (hasNetWorthHistory) {
      maxScore = 5;
      if (netWorthPass) score++;
    }

    let ratingLabel = "Zona vulnerable";
    let ratingColor = EXPENSE_COLOR;
    if (score >= 4) {
      ratingLabel = "Salud financiera sólida";
      ratingColor = INCOME_COLOR;
    } else if (score >= 2) {
      ratingLabel = "Estable con margen de mejora";
      ratingColor = WARNING_COLOR;
    }

    return {
      inputs: {
        income,
        essentials,
        debtMonthly,
        committedMonthly,
        savingsInv,
        liquid,
        invested,
        debtTotal,
        prevNet12m
      },
      score,
      maxScore,
      ratingLabel,
      ratingColor,
      freeCashFlow,
      indicators: {
        savings: {
          title: "Tasa de ahorro / inversión",
          value: savingsRate,
          pass: savingsPass,
          status: savingsStatus,
          missing: savingsMissing,
          targetLabel: "Objetivo: ≥ 20%"
        },
        emergency: {
          title: "Fondo de emergencia",
          value: emergencyMonths,
          pass: emergencyPass,
          status: emergencyStatus,
          surplus: emergencySurplus,
          targetLabel: "Objetivo: ≥ 3 meses (ideal 6)"
        },
        debt: {
          title: "Ratio de endeudamiento",
          value: debtRatio,
          pass: debtPass,
          status: debtStatus,
          targetLabel: "Objetivo: ≤ 35%"
        },
        essentials: {
          title: "Gastos fijos esenciales",
          value: essentialsRatio,
          combinedValue: combinedRatio,
          pass: essentialsPass,
          status: essentialsStatus,
          targetLabel: "Objetivo: ≤ 50%"
        },
        netWorth: {
          title: "Patrimonio neto y tendencia",
          value: netWorth,
          hasHistory: hasNetWorthHistory,
          delta: netWorthDelta,
          deltaPct: netWorthDeltaPct,
          pass: netWorthPass,
          status: netWorthStatus,
          targetLabel: hasNetWorthHistory ? "Objetivo: > hace 12 meses" : "Pendiente de histórico"
        }
      }
    };
  }

  function statusMeta(status) {
    if (status === "ok") return { color: INCOME_COLOR, bg: "rgba(0,168,120,0.14)", label: "Saludable" };
    if (status === "warn") return { color: WARNING_COLOR, bg: "rgba(245,158,11,0.16)", label: "Mejorable" };
    if (status === "bad") return { color: EXPENSE_COLOR, bg: "rgba(244,63,94,0.15)", label: "Atención" };
    return { color: MUTED_COLOR, bg: "rgba(100,116,139,0.14)", label: "Pendiente" };
  }

  function renderIndicatorCard({ title, valueText, status, targetLabel, progressPct, tipHtml }) {
    const meta = statusMeta(status);
    const clamped = Math.max(0, Math.min(100, safeNum(progressPct)));
    return `
      <div class="card" style="display:flex; flex-direction:column; gap:10px;">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px;">
          <div style="min-width:0;">
            <div style="font-size:14.5px; font-weight:700;">${title}</div>
            <div style="font-size:12px; color:var(--muted); margin-top:2px;">${targetLabel}</div>
          </div>
          <div style="text-align:right; flex-shrink:0;">
            <div class="tabular" style="font-size:19px; font-weight:800; line-height:1.1;">${valueText}</div>
            <span style="display:inline-block; margin-top:4px; padding:2px 8px; border-radius:999px; font-size:11px; font-weight:700; background:${meta.bg}; color:${meta.color};">
              ${meta.label}
            </span>
          </div>
        </div>
        <div class="progress-track" style="height:8px;">
          <div class="progress-fill" style="width:${clamped}%; background:${meta.color};"></div>
        </div>
        <div style="font-size:12.5px; color:var(--muted); line-height:1.4;">${tipHtml}</div>
      </div>
    `;
  }

  /**
   * 3. VIEW RENDERER: Renders the Salud Financiera screen matching Bento Vibrante.
   */
  function renderView({ state, selectedMonth, helpers, isSimulation = false }) {
    const { fmt, fmtCompact } = helpers;
    const derived = deriveInputs(state, selectedMonth, helpers);
    const res = calculate(derived.inputs);
    const { inputs, indicators, score, maxScore, ratingLabel, ratingColor, freeCashFlow } = res;

    const ringR = 40;
    const ringCirc = 2 * Math.PI * ringR;
    const ringPct = maxScore > 0 ? score / maxScore : 0;

    // Indicator tips
    const savTip = inputs.income <= 0
      ? "Añade tus ingresos netos mensuales o configúralos en el simulador."
      : indicators.savings.pass
        ? `¡Buen ritmo! Estás destinando <strong class="tabular">${fmt(inputs.savingsInv)}/mes</strong> a ahorro e inversión.`
        : `Te faltan <strong class="tabular">${fmt(indicators.savings.missing)}/mes</strong> para alcanzar el 20%.`;

    const emTip = inputs.committedMonthly <= 0
      ? "Añade tus gastos fijos esenciales o cuotas de deuda para calcular los meses de cobertura."
      : indicators.emergency.surplus > 0
        ? `Tienes un <strong>excedente líquido de <span class="tabular">${fmtCompact(indicators.emergency.surplus)}</span></strong> sobre el colchón ideal de 6 meses que podrías optimizar/invertir.`
        : indicators.emergency.pass
          ? `Cumples el mínimo de 3 meses. Para el ideal de 6 meses te faltan <strong class="tabular">${fmtCompact(Math.abs(indicators.emergency.surplus))}</strong>.`
          : `Conviene reforzar tu colchón hasta al menos <strong>3 meses</strong> (<strong class="tabular">${fmtCompact(inputs.committedMonthly * 3)}</strong>).`;

    const debtTip = inputs.debtMonthly === 0
      ? "Sin cuotas mensuales de deuda registradas. Excelente posición de partida."
      : indicators.debt.pass
        ? `Tus cuotas (<strong class="tabular">${fmt(inputs.debtMonthly)}/mes</strong>) están dentro del margen saludable.`
        : `Tus cuotas superan el 35% recomendado; prioriza amortizar o reducir financiación.`;

    const essTip = inputs.income <= 0
      ? "Configura tus ingresos netos para evaluar el peso de tus gastos esenciales."
      : `Combinando esenciales + deuda: <strong class="tabular">${indicators.essentials.combinedValue.toFixed(1)}%</strong> de tus ingresos (${fmtCompact(inputs.committedMonthly)}/mes).`;

    const nwTip = !indicators.netWorth.hasHistory
      ? `Patrimonio neto actual: <strong class="tabular">${fmtCompact(indicators.netWorth.value)}</strong>${inputs.debtTotal > 0 ? ` (descontando ${fmtCompact(inputs.debtTotal)} de deuda)` : ""}. Añade tu patrimonio de hace 12 meses para puntuar sobre 5.`
      : indicators.netWorth.pass
        ? `Has crecido <strong class="tabular" style="color:${INCOME_COLOR};">${fmt(indicators.netWorth.delta, true)}</strong>${indicators.netWorth.deltaPct !== null ? ` (+${indicators.netWorth.deltaPct.toFixed(1)}%)` : ""} en los últimos 12 meses.`
        : `Variación de <strong class="tabular" style="color:${EXPENSE_COLOR};">${fmt(indicators.netWorth.delta, true)}</strong> respecto a hace 12 meses.`;

    return `
      <div style="display:flex; align-items:center; justify-content:space-between; gap:8px;">
        <button type="button" data-goto="dashboard" class="link-btn" style="font-size:14px;">‹ Volver a Resumen</button>
        ${derived.hasOverrides || isSimulation ? `<span style="padding:3px 9px; border-radius:999px; font-size:11px; font-weight:700; background:rgba(245,158,11,0.16); color:${WARNING_COLOR};">Valores personalizados</span>` : `<span style="font-size:12px; color:var(--muted);">Datos automáticos</span>`}
      </div>

      <!-- Cabecera con puntuación global -->
      <div class="hero-card" style="gap:16px;">
        <div style="display:flex; align-items:center; gap:16px; position:relative; z-index:1;">
          <div style="position:relative; width:96px; height:96px; display:flex; align-items:center; justify-content:center; flex-shrink:0;">
            <svg width="96" height="96" viewBox="0 0 96 96">
              <circle cx="48" cy="48" r="${ringR}" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="10"/>
              <circle cx="48" cy="48" r="${ringR}" fill="none" stroke="#ffffff" stroke-width="10" stroke-linecap="round"
                stroke-dasharray="${ringPct * ringCirc} ${ringCirc}" transform="rotate(-90 48 48)"/>
            </svg>
            <div style="position:absolute; text-align:center;">
              <div class="tabular" style="font-size:22px; font-weight:800; line-height:1;">${score} / ${maxScore}</div>
              <div style="font-size:11px; opacity:.85;">puntos</div>
            </div>
          </div>
          <div style="min-width:0;">
            <div style="font-size:12px; opacity:.85; font-weight:600;">Salud Financiera</div>
            <div style="font-size:20px; font-weight:800; line-height:1.2; margin-top:2px;">${ratingLabel}</div>
            <div style="font-size:12px; opacity:.88; margin-top:6px;">
              ${maxScore === 4 ? "Añade histórico 12m para puntuar sobre 5." : "Evaluación completa de los 5 indicadores."}
            </div>
          </div>
        </div>
        <div class="hero-actions">
          <button type="button" data-open-salud-sim="1" class="hero-chip">🎛️ Editar / Simular</button>
          ${derived.hasOverrides ? `<button type="button" data-reset-salud="1" class="hero-chip">↺ Usar datos reales</button>` : ""}
        </div>
      </div>

      <!-- Resumen rápido de flujo de caja -->
      <div class="card" style="display:flex; flex-direction:column; gap:12px;">
        <div class="card-title-row" style="margin-bottom:0;">
          <h2 class="card-title">Flujo de caja mensual</h2>
          <span style="font-size:12px; color:var(--muted);">Margen libre</span>
        </div>
        <div class="bento-grid">
          <div style="padding:10px 12px; border-radius:14px; background:var(--bento-mint-bg); border:1px solid var(--bento-mint-border);">
            <div style="font-size:11.5px; color:var(--muted);">Ingresos</div>
            <div class="tabular" style="font-size:15px; font-weight:800; color:${INCOME_COLOR};">${fmtCompact(inputs.income)}</div>
          </div>
          <div style="padding:10px 12px; border-radius:14px; background:var(--bento-coral-bg); border:1px solid var(--bento-coral-border);">
            <div style="font-size:11.5px; color:var(--muted);">Comprometidos</div>
            <div class="tabular" style="font-size:15px; font-weight:800; color:${EXPENSE_COLOR};">${fmtCompact(inputs.committedMonthly)}</div>
          </div>
          <div style="padding:10px 12px; border-radius:14px; background:var(--bento-lavender-bg); border:1px solid var(--bento-lavender-border);">
            <div style="font-size:11.5px; color:var(--muted);">Ahorro / Inv.</div>
            <div class="tabular" style="font-size:15px; font-weight:800; color:var(--bento-lavender-accent);">${fmtCompact(inputs.savingsInv)}</div>
          </div>
          <div style="padding:10px 12px; border-radius:14px; background:var(--card-alt); border:1px solid var(--border);">
            <div style="font-size:11.5px; color:var(--muted);">Margen libre</div>
            <div class="tabular" style="font-size:15px; font-weight:800; color:${freeCashFlow >= 0 ? INCOME_COLOR : EXPENSE_COLOR};">${fmtCompact(freeCashFlow)}</div>
          </div>
        </div>
        <div style="font-size:12px; color:var(--muted);">
          ${freeCashFlow >= 0
            ? `Te quedan <strong class="tabular">${fmt(freeCashFlow)}/mes</strong> disponibles para gastos variables u ocio.`
            : `Tus compromisos y ahorro superan tus ingresos en <strong class="tabular" style="color:${EXPENSE_COLOR};">${fmt(Math.abs(freeCashFlow))}/mes</strong>.`}
        </div>
      </div>

      ${(() => {
        const bd = derived.breakdown;
        const section = (label, lines, isManual, manualVal) => {
          const badge = isManual
            ? `<span style="padding:2px 7px; border-radius:999px; font-size:10.5px; font-weight:700; background:rgba(245,158,11,0.16); color:${WARNING_COLOR};">Manual: ${fmtCompact(manualVal)}</span>`
            : `<span style="font-size:11px; color:var(--muted);">${lines.length} concepto${lines.length === 1 ? "" : "s"}</span>`;
          const rows = lines.length
            ? lines.map((x) => `
              <div style="display:flex; justify-content:space-between; gap:8px; font-size:12px; padding:3px 0;">
                <span style="min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${esc(x.title)} <span style="color:var(--muted); font-size:11px;">(${esc(x.source)} · ${esc(x.catName)})</span></span>
                <span class="tabular" style="font-weight:700; flex-shrink:0;">${fmtCompact(x.amount)}</span>
              </div>
            `).join("")
            : `<div style="font-size:11.5px; color:var(--muted);">Ninguno detectado automáticamente.</div>`;
          return `
            <div style="padding-top:8px; border-top:1px solid var(--border);">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:4px;">
                <strong style="font-size:12.5px;">${label}</strong>
                ${badge}
              </div>
              ${rows}
            </div>
          `;
        };
        const otherHtml = bd.otherFixed.length ? `
          <div style="padding-top:8px; border-top:1px solid var(--border);">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:4px;">
              <strong style="font-size:12.5px; color:var(--muted);">Otros fijos no esenciales (no sumados)</strong>
              <span style="font-size:11px; color:var(--muted);">${bd.otherFixed.length}</span>
            </div>
            ${bd.otherFixed.map((x) => `
              <div style="display:flex; justify-content:space-between; gap:8px; font-size:12px; padding:3px 0; color:var(--muted);">
                <span style="min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${esc(x.title)} <span style="font-size:11px;">(${esc(x.catName)})</span></span>
                <span class="tabular" style="flex-shrink:0;">${fmtCompact(x.amount)}</span>
              </div>
            `).join("")}
          </div>
        ` : "";
        return `
          <details class="card" ${derived.hasOverrides ? "open" : ""} style="padding:12px 14px;">
            <summary style="cursor:pointer; font-size:13px; font-weight:700; display:flex; align-items:center; justify-content:space-between; list-style:none;">
              <span>🔎 De dónde salen los datos</span>
              <span style="font-size:11.5px; font-weight:600; color:var(--muted);">${derived.hasOverrides ? "⚠️ Hay valores manuales" : "Automático (Fijos)"}</span>
            </summary>
            <div style="display:flex; flex-direction:column; gap:8px; margin-top:8px;">
              ${derived.hasOverrides ? `
                <div style="font-size:11.5px; background:rgba(245,158,11,0.12); border:1px solid rgba(245,158,11,0.35); border-radius:10px; padding:8px 10px; color:var(--text);">
                  Tienes valores guardados manualmente en el simulador. Pulsa <strong>«↺ Usar datos reales»</strong> arriba para que todo se calcule automáticamente desde <strong>Fijos</strong>.
                </div>
              ` : ""}
              ${section("Ingresos netos", bd.income, bd.overrides.income, inputs.income)}
              ${section("Gastos fijos esenciales", bd.essentials, bd.overrides.essentials, inputs.essentials)}
              ${section("Cuotas de deuda", bd.debt, bd.overrides.debt, inputs.debtMonthly)}
              ${section("Ahorro / Inversión", bd.savings, bd.overrides.savings, inputs.savingsInv)}
              ${otherHtml}
            </div>
          </details>
        `;
      })()}

      <!-- 5 Indicadores -->
      ${renderIndicatorCard({
        title: indicators.savings.title,
        valueText: `${indicators.savings.value.toFixed(1)}%`,
        status: indicators.savings.status,
        targetLabel: indicators.savings.targetLabel,
        progressPct: (indicators.savings.value / 30) * 100,
        tipHtml: savTip
      })}

      ${renderIndicatorCard({
        title: indicators.emergency.title,
        valueText: `${indicators.emergency.value.toFixed(1)} meses`,
        status: indicators.emergency.status,
        targetLabel: indicators.emergency.targetLabel,
        progressPct: (indicators.emergency.value / 6) * 100,
        tipHtml: emTip
      })}

      ${renderIndicatorCard({
        title: indicators.debt.title,
        valueText: `${indicators.debt.value.toFixed(1)}%`,
        status: indicators.debt.status,
        targetLabel: indicators.debt.targetLabel,
        progressPct: Math.min(100, (indicators.debt.value / 50) * 100),
        tipHtml: debtTip
      })}

      ${renderIndicatorCard({
        title: indicators.essentials.title,
        valueText: `${indicators.essentials.value.toFixed(1)}%`,
        status: indicators.essentials.status,
        targetLabel: indicators.essentials.targetLabel,
        progressPct: Math.min(100, (indicators.essentials.value / 80) * 100),
        tipHtml: essTip
      })}

      ${renderIndicatorCard({
        title: indicators.netWorth.title,
        valueText: fmtCompact(indicators.netWorth.value),
        status: indicators.netWorth.status,
        targetLabel: indicators.netWorth.targetLabel,
        progressPct: indicators.netWorth.hasHistory ? (indicators.netWorth.pass ? 100 : 35) : 0,
        tipHtml: nwTip
      })}

      <button type="button" data-open-salud-sim="1" class="btn btn-primary" style="width:100%; padding:13px; border-radius:16px; font-size:14px;">
        🎛️ Simular escenarios ("¿Y si subo mi ETF?")
      </button>
    `;
  }

  /**
   * 4. SIMULATOR / EDITOR MODAL
   */
  function openSimulatorModal({ state, selectedMonth, helpers, openModal, closeModal, saveState, render, showToast }) {
    const { parseAmt } = helpers;
    const { inputs } = deriveInputs(state, selectedMonth, helpers);
    const numStr = (v) => (v === null || v === undefined ? "" : String(Math.round(v * 100) / 100).replace(".", ","));

    const html = `
      <div style="font-size:12px; color:var(--muted);">
        Ajusta cualquiera de estos parámetros para simular escenarios (ej. subir tu ETF a 450 €/mes) o añadir tus deudas e histórico de 12 meses.
      </div>
      <div style="font-size:11.5px; color:var(--muted); background:var(--card-alt); border:1px solid var(--border); border-radius:12px; padding:8px 10px; line-height:1.45;">
        💡 <strong>Cálculo automático desde Fijos:</strong><br/>
        • <strong>Ingresos</strong>: toma tus <em>Ingresos recurrentes</em> activos.<br/>
        • <strong>Esenciales</strong>: suma <em>Alquiler, Parking, Suministros, Internet, Alimentación…</em> activos (y gastos variables sin fijo).<br/>
        • <strong>Deuda</strong>: gastos en <strong>💳 Préstamos / Deuda</strong> (o título <em>«cuota vehículo»</em>).<br/>
        • <strong>Ahorro / Inv.</strong>: añade un fijo en <strong>📈 Inversiones</strong> o <strong>🎯 Metas</strong> (ETF, pensión, ahorro) o aporta en <em>Metas</em>.
      </div>
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
        <div>
          <label style="display:block; font-size:12px; color:var(--muted); margin-bottom:4px;">Ingresos netos/mes</label>
          <input id="sf-income" class="input tabular" type="text" inputmode="decimal" value="${numStr(inputs.ingresosNetosMensuales)}" />
        </div>
        <div>
          <label style="display:block; font-size:12px; color:var(--muted); margin-bottom:4px;">Gastos esenciales/mes</label>
          <input id="sf-ess" class="input tabular" type="text" inputmode="decimal" value="${numStr(inputs.gastosFijosEsenciales)}" />
        </div>
        <div>
          <label style="display:block; font-size:12px; color:var(--muted); margin-bottom:4px;">Cuotas deuda/mes</label>
          <input id="sf-debt-m" class="input tabular" type="text" inputmode="decimal" value="${numStr(inputs.cuotasDeudaMensual)}" />
        </div>
        <div>
          <label style="display:block; font-size:12px; color:var(--muted); margin-bottom:4px;">Ahorro / Inv. mes</label>
          <input id="sf-save-m" class="input tabular" type="text" inputmode="decimal" value="${numStr(inputs.ahorroInversionMensual)}" />
        </div>
        <div>
          <label style="display:block; font-size:12px; color:var(--muted); margin-bottom:4px;">Fondo líquido (€)</label>
          <input id="sf-liquid" class="input tabular" type="text" inputmode="decimal" value="${numStr(inputs.fondoEmergenciaLiquido)}" />
        </div>
        <div>
          <label style="display:block; font-size:12px; color:var(--muted); margin-bottom:4px;">Invertido (ETF/Plan)</label>
          <input id="sf-inv" class="input tabular" type="text" inputmode="decimal" value="${numStr(inputs.patrimonioInvertido)}" />
        </div>
        <div>
          <label style="display:block; font-size:12px; color:var(--muted); margin-bottom:4px;">Deuda total (opc.)</label>
          <input id="sf-debt-t" class="input tabular" type="text" inputmode="decimal" value="${numStr(inputs.deudaPendienteTotal)}" placeholder="0" />
        </div>
        <div>
          <label style="display:block; font-size:12px; color:var(--muted); margin-bottom:4px;">Patrim. hace 12m (opc.)</label>
          <input id="sf-prev12" class="input tabular" type="text" inputmode="decimal" value="${numStr(inputs.patrimonioNetoHace12Meses)}" placeholder="Sin dato" />
        </div>
      </div>
      <button type="button" id="sf-reset-auto" class="btn btn-outline">↺ Restablecer a datos automáticos</button>
    `;

    openModal("Simular / Editar valores", html, () => {
      const readOpt = (id) => {
        const raw = document.getElementById(id).value.trim();
        if (!raw) return null;
        const n = parseAmt(raw);
        return Number.isFinite(n) ? n : null;
      };
      state.healthConfig = {
        ingresosNetosMensuales: readOpt("sf-income"),
        gastosFijosEsenciales: readOpt("sf-ess"),
        cuotasDeudaMensual: readOpt("sf-debt-m"),
        ahorroInversionMensual: readOpt("sf-save-m"),
        fondoEmergenciaLiquido: readOpt("sf-liquid"),
        patrimonioInvertido: readOpt("sf-inv"),
        deudaPendienteTotal: readOpt("sf-debt-t"),
        patrimonioNetoHace12Meses: readOpt("sf-prev12")
      };
      saveState();
      closeModal();
      render();
      showToast("Salud financiera actualizada");
    }, "Aplicar");

    document.getElementById("sf-reset-auto").onclick = () => {
      state.healthConfig = {};
      saveState();
      closeModal();
      render();
      showToast("Datos automáticos restaurados");
    };
  }

  window.MiCarteraSalud = {
    deriveInputs,
    calculate,
    renderView,
    openSimulatorModal
  };
})();
