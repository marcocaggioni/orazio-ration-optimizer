"use strict";
/* Orazio — least-cost dairy ration optimizer.
   Model after Claudio Caggioni's orazio3.bas (15.05.86):
   minimize sum(price_i * x_i) subject to nutrient constraints
   (the "<" costrizioni first, then the ">" ones) and per-ingredient
   caps, which the original expressed as extra "<" constraints.
   LP solved in the browser by Python (Pyodide) running
   scipy.optimize.linprog with the HiGHS solver — see solve(). */

const I18N = {
  it: {
    subtitle: "Ottimizzatore di razioni per vacche da latte a costo minimo",
    story: "Nel 1986 Claudio Caggioni scrisse in QBasic, per l'Associazione Italiana Allevatori, un programma che formulava la razione più economica con la programmazione lineare. Quarant'anni dopo, l'assistente AI di suo figlio Marco lo ha ritrovato e lo ha riportato in vita come strumento web moderno — stessa matematica, nuova interfaccia. L'esempio precaricato è il suo file salvato NVIT30.ORA: una vacca di 600 kg, 30 litri di latte, 3,5% di grasso.",
    mapLink: "🗺️ La mappa di Orazio — i cinque modi di usarlo, in un JSON Canvas interattivo →",
    originalLink: "🖥️ Prova l'originale del 1986 — il QBasic di Claudio, nel browser →",
    notebooksLink: "📓 I notebook Jupyter — la matematica spiegata ed eseguita in Python, nel browser →",
    mobileLink: "📱 Versione mobile — slider grandi, pensata per il telefono in stalla →",
    marimoLink: "⚡ App marimo — notebook reattivo: muovi gli slider, la razione si aggiorna da sola →",
    cowTitle: "🐄 La vacca — calcolo dei fabbisogni",
    cowHint: "Le stesse formule della routine «CALCOLO FABBISOGNI» (menu 9) del programma originale.",
    weight: "Peso (kg)", milk: "Latte (litri/giorno)", fat: "Grasso (%)",
    applyReq: "Applica i fabbisogni ai vincoli",
    constraintsTitle: "⚖️ Vincoli nutrizionali (le «costrizioni»)",
    constraintsHint: "SS = sostanza secca, PG = proteina grezza, FG = fibra grezza, UFL = unità foraggere latte. Coefficienti per kg di alimento tal quale, come nel file originale.",
    nutrient: "Nutriente", sense: "Tipo", bound: "Valore", unit: "Unità",
    ingredientsTitle: "🌾 Ingredienti",
    ingredientsHint: "Prezzi e coefficienti tecnici dal file NVIT30.ORA di Claudio (prezzi presumibilmente in lire/kg). Le sigle sono quelle originali; le espansioni sono interpretazioni probabili. Modifica liberamente, poi ottimizza.",
    ingredient: "Ingrediente", price: "Prezzo /kg", minKg: "Min kg", maxKg: "Max kg",
    addIngredient: "+ Aggiungi ingrediente", reset: "↺ Ripristina l'esempio NVIT30",
    resultTitle: "🥛 La razione ottimale",
    solve: "Ottimizza la razione",
    printPdf: "🖨️ Stampa PDF",
    pdfTitle: "Orazio — La razione ottimale",
    pdfDate: "Generato il",
    stability: "Analisi della soluzione",
    stabilityTitle: "📐 Analisi della soluzione — prezzi ombra",
    stabilityHint: "Le tre analisi del programma originale del 1986, calcolate sulla soluzione ottimale qui sopra. Se modifichi i dati, ottimizza di nuovo prima di leggerle.",
    entryTitle: "1 · Prezzo soglia per l'ingresso nella soluzione",
    entryHint: "Ingredienti fuori dalla razione: se il prezzo scende sotto la soglia, l'ingrediente comincia a entrare nella razione ottimale (schermata «ANALISI DELLA SOLUZIONE»).",
    entryNone: "Nessun ingrediente è fuori dalla razione.",
    rangeTitle: "2 · Intervallo di stabilità dei prezzi",
    rangeHint: "Ingredienti nella razione: finché il prezzo resta tra «diminuisce fino a» e «aumenta fino a», la composizione ottimale non cambia (voce 8 del menu originale, AUMENTA/DIMINUISCE).",
    shadowTitle: "3 · Costi marginali dei vincoli (prezzi ombra)",
    shadowHint: "Quanto aumenterebbe il costo giornaliero stringendo ciascun vincolo di un'unità (la sezione «COSTI MARGINALI» del programma originale). Zero = vincolo non attivo, con margine.",
    colCurrentPrice: "Prezzo attuale /kg", colThreshold: "Entra sotto /kg",
    colDecreasesTo: "Diminuisce fino a /kg", colIncreasesTo: "Aumenta fino a /kg",
    colShadow: "Costo marginale /unità", colStatus: "Stato",
    binding: "attivo", slack: "con margine",
    stabilityStale: "I dati sono cambiati dopo l'ultima ottimizzazione: premi «Ottimizza la razione» e poi di nuovo «Analisi della soluzione».",
    computingStability: "⏳ Calcolo l'analisi della soluzione…",
    footer: "Codice originale © Claudio Caggioni (1986), conservato in legacy/. Interfaccia moderna realizzata con l'aiuto di Muse, l'assistente AI di Marco. Calcolo in Python nel browser (Pyodide + SciPy/HiGHS). Strumento dimostrativo: verificare sempre le razioni con un nutrizionista.",
    perDay: "al giorno", totalCost: "Costo minimo",
    colIngredient: "Ingrediente", colKg: "kg/giorno", colCost: "Costo",
    nutrientCheck: "Verifica dei nutrienti", total: "Totale", boundCol: "Vincolo",
    chartTitle: "Composizione della razione", chartEmpty: "Ottimizza la razione per vedere il grafico a torta della composizione.",
    infeasible: "Il problema è insolubile con questi vincoli — come diceva il programma del 1986: «IL PROBLEMA E' INSOLUBILE». Allenta qualche vincolo e riprova.",
    reqLabels: { SS: "SSI (ingestione SS)", UFL: "UFL", PG: "PG (proteina)", FG: "FG (fibra)" },
    nutrientNames: { SS: "SS — sostanza secca", PG: "PG — proteina grezza", FG: "FG — fibra grezza", UFL: "UFL — energia" },
    units: { SS: "kg", PG: "kg", FG: "kg", UFL: "UFL" },
    ingredientNames: {
      SM: "SM — silomais", PG: "PG — paglia (?)", MA: "MA — mais", OR: "OR — orzo",
      SO: "SO — soia", GI: "GI — girasole", PB: "PB — polpe di bietola",
      M21: "M21 — integratore (?)", CO: "CO — cotone"
    },
    newIngredient: "Nuovo ingrediente",
    loading: "⏳ Carico Python e SciPy nel browser (solo la prima volta, qualche secondo)…",
    solving: "⏳ Ottimizzo…"
  },
  en: {
    subtitle: "Least-cost dairy cow ration optimizer",
    story: "In 1986 Claudio Caggioni wrote, in QBasic for the Associazione Italiana Allevatori (Italian Breeders' Association), a program that formulated the cheapest ration by linear programming. Forty years later, his son Marco's AI assistant found it again and brought it back to life as a modern web tool — same mathematics, new interface. The preloaded example is his own saved file NVIT30.ORA: a 600 kg cow, 30 litres of milk, 3.5% fat.",
    mapLink: "🗺️ The Orazio map — the five ways to use it, as an interactive JSON Canvas →",
    originalLink: "🖥️ Try the 1986 original — Claudio's QBasic, in your browser →",
    notebooksLink: "📓 The Jupyter notebooks — the mathematics explained and run in Python, in your browser →",
    mobileLink: "📱 Mobile version — big sliders, made for the phone in the barn →",
    marimoLink: "⚡ marimo app — reactive notebook: move the sliders, the ration updates itself →",
    cowTitle: "🐄 The cow — requirement calculation",
    cowHint: "The very formulas from the original program's “CALCOLO FABBISOGNI” routine (menu 9).",
    weight: "Weight (kg)", milk: "Milk (litres/day)", fat: "Fat (%)",
    applyReq: "Apply requirements to constraints",
    constraintsTitle: "⚖️ Nutrient constraints (the “costrizioni”)",
    constraintsHint: "SS = dry matter, PG = crude protein, FG = crude fibre, UFL = milk forage units (energy). Coefficients per kg as-fed, as in the original file.",
    nutrient: "Nutrient", sense: "Sense", bound: "Bound", unit: "Unit",
    ingredientsTitle: "🌾 Ingredients",
    ingredientsHint: "Prices and technical coefficients from Claudio's NVIT30.ORA file (prices presumably in lire/kg). Abbreviations are the original ones; expansions are best-effort interpretations. Edit freely, then optimize.",
    ingredient: "Ingredient", price: "Price /kg", minKg: "Min kg", maxKg: "Max kg",
    addIngredient: "+ Add ingredient", reset: "↺ Restore the NVIT30 example",
    resultTitle: "🥛 The optimal ration",
    solve: "Optimize the ration",
    printPdf: "🖨️ Print PDF",
    pdfTitle: "Orazio — The optimal ration",
    pdfDate: "Generated on",
    stability: "Analysis of the solution",
    stabilityTitle: "📐 Analysis of the solution — shadow prices",
    stabilityHint: "The three analyses from the original 1986 program, computed on the optimal solution above. If you change the inputs, optimize again before reading them.",
    entryTitle: "1 · Entry threshold prices",
    entryHint: "Ingredients left out of the ration: if the price falls below the threshold, the ingredient starts entering the optimal ration (the “ANALISI DELLA SOLUZIONE” screen).",
    entryNone: "No ingredient is left out of the ration.",
    rangeTitle: "2 · Price stability ranges",
    rangeHint: "Ingredients in the ration: as long as the price stays between “decreases to” and “increases to”, the optimal composition does not change (original menu item 8, AUMENTA/DIMINUISCE).",
    shadowTitle: "3 · Marginal costs of the constraints (shadow prices)",
    shadowHint: "How much the daily cost would rise if each constraint were tightened by one unit (the “COSTI MARGINALI” section of the original program). Zero = constraint not binding, with slack.",
    colCurrentPrice: "Current price /kg", colThreshold: "Enters below /kg",
    colDecreasesTo: "Decreases to /kg", colIncreasesTo: "Increases to /kg",
    colShadow: "Marginal cost /unit", colStatus: "Status",
    binding: "binding", slack: "slack",
    stabilityStale: "The inputs changed after the last optimization: press “Optimize the ration”, then “Analysis of the solution” again.",
    computingStability: "⏳ Computing the analysis of the solution…",
    footer: "Original code © Claudio Caggioni (1986), preserved in legacy/. Modern interface built with the help of Muse, Marco's AI assistant. Computation in Python in the browser (Pyodide + SciPy/HiGHS). Demonstration tool: always check rations with a nutritionist.",
    perDay: "per day", totalCost: "Minimum cost",
    colIngredient: "Ingredient", colKg: "kg/day", colCost: "Cost",
    nutrientCheck: "Nutrient check", total: "Total", boundCol: "Constraint",
    chartTitle: "Ration composition", chartEmpty: "Optimize the ration to see the pie chart of its composition.",
    infeasible: "The problem is infeasible with these constraints — as the 1986 program put it: “IL PROBLEMA E' INSOLUBILE”. Loosen a constraint and try again.",
    reqLabels: { SS: "DMI (dry-matter intake)", UFL: "UFL (energy)", PG: "PG (protein)", FG: "FG (fibre)" },
    nutrientNames: { SS: "SS — dry matter", PG: "PG — crude protein", FG: "FG — crude fibre", UFL: "UFL — energy" },
    units: { SS: "kg", PG: "kg", FG: "kg", UFL: "UFL" },
    ingredientNames: {
      SM: "SM — corn silage", PG: "PG — straw (?)", MA: "MA — corn", OR: "OR — barley",
      SO: "SO — soybean meal", GI: "GI — sunflower meal", PB: "PB — beet pulp",
      M21: "M21 — supplement (?)", CO: "CO — cottonseed"
    },
    newIngredient: "New ingredient",
    loading: "⏳ Loading Python and SciPy in your browser (first time only, a few seconds)…",
    solving: "⏳ Optimizing…"
  }
};

/* NVIT30.ORA, decoded: 9 ingredients, 11 constraints
   (7 of type "<", then 4 of type ">"). The five single-ingredient
   caps and the M21 >= 0 row become min/max bounds here; the four
   nutrient rows stay as constraints. Prices as in the file. */
const EXAMPLE = {
  constraints: [
    { key: "SS", sense: "max", bound: 20.3 },
    { key: "PG", sense: "min", bound: 3.1 },
    { key: "FG", sense: "min", bound: 3.45 },
    { key: "UFL", sense: "min", bound: 18.7 }
  ],
  ingredients: [
    { code: "SM",  price: 70,  SS: 0.32, PG: 0.027, FG: 0.066, UFL: 0.28, min: 0, max: 25 },
    { code: "PG",  price: 120, SS: 0.90, PG: 0.038, FG: 0.351, UFL: 0.35, min: 0, max: 2.2 },
    { code: "MA",  price: 250, SS: 0.71, PG: 0.064, FG: 0.018, UFL: 0.85, min: 0, max: 4.5 },
    { code: "OR",  price: 370, SS: 0.86, PG: 0.099, FG: 0.039, UFL: 0.93, min: 0, max: "" },
    { code: "SO",  price: 420, SS: 0.91, PG: 0.441, FG: 0.063, UFL: 0.88, min: 0, max: "" },
    { code: "GI",  price: 260, SS: 0.89, PG: 0.320, FG: 0.203, UFL: 0.71, min: 0, max: 1.5 },
    { code: "PB",  price: 290, SS: 0.91, PG: 0.091, FG: 0.184, UFL: 0.82, min: 0, max: 2 },
    { code: "M21", price: 360, SS: 0.87, PG: 0.178, FG: 0.109, UFL: 0.82, min: 0, max: "" },
    { code: "CO",  price: 465, SS: 0.93, PG: 0.231, FG: 0.167, UFL: 1.22, min: 0, max: 3 }
  ]
};

let lang = localStorage.getItem("orazio-lang") ||
  ((navigator.language || "it").toLowerCase().startsWith("it") ? "it" : "en");
let state = structuredClone(EXAMPLE);
let lastResult = null;
/* Snapshot of the model as last solved, plus its stability
   analysis once computed. Any input change invalidates both, so
   the stability panel can never show stale numbers. */
let lastModel = null;
let lastStability = null;

function markStale() {
  lastModel = null;
  lastStability = null;
  const btn = document.querySelector("#stability");
  if (btn) btn.disabled = true;
  const pdfBtn = document.querySelector("#print-pdf");
  if (pdfBtn) pdfBtn.disabled = true;
  const panel = document.querySelector("#stability-panel");
  if (panel && panel.innerHTML) {
    panel.innerHTML = `<p class="hint">${I18N[lang].stabilityStale}</p>`;
  }
}

const $ = (s) => document.querySelector(s);
const t = () => I18N[lang];
const fmt = (x, d = 2) => Number(x).toLocaleString(lang === "it" ? "it-IT" : "en-GB",
  { minimumFractionDigits: d, maximumFractionDigits: d });

function ingredientLabel(ing) {
  return ing.name || t().ingredientNames[ing.code] || ing.code;
}

/* Claudio's requirement formulas, orazio3.bas lines 6120–6180. */
function requirements() {
  const peso = parseFloat($("#cow-weight").value) || 0;
  const latte = parseFloat($("#cow-milk").value) || 0;
  const grasso = parseFloat($("#cow-fat").value) || 0;
  const round1 = (x) => Math.floor(x * 10 + 0.5) / 10;
  const ssi = round1(1.85 * peso / 100 + 0.305 * grasso * latte / 3.5);
  const fpg = round1((0.14 + 0.06 * peso / 100) + 0.087 * grasso * latte / 3.5);
  const mcal = round1((1.28 * peso / 100 + 2.1) + 0.75 * grasso * latte / 3.5);
  const fg = round1(ssi * 0.17);
  const ufl = mcal / 1.73;
  return { SS: ssi, PG: fpg, FG: fg, UFL: ufl };
}

function renderRequirements() {
  const r = requirements();
  $("#requirements").innerHTML = Object.keys(r).map((k) =>
    `<span>${t().reqLabels[k]}: <b>${fmt(r[k])}</b></span>`).join("");
}

function renderConstraints() {
  $("#constraints-table tbody").innerHTML = state.constraints.map((c, i) => `
    <tr>
      <td>${t().nutrientNames[c.key]}</td>
      <td>${c.sense === "max" ? "≤" : "≥"}</td>
      <td><input type="number" step="any" value="${c.bound}" data-constraint="${i}"></td>
      <td>${t().units[c.key]}</td>
    </tr>`).join("");
  document.querySelectorAll("[data-constraint]").forEach((el) => {
    el.addEventListener("input", () => {
      state.constraints[+el.dataset.constraint].bound = parseFloat(el.value);
      markStale();
    });
  });
}

function renderIngredients() {
  const fields = ["price", "SS", "PG", "FG", "UFL", "min", "max"];
  $("#ingredients-table tbody").innerHTML = state.ingredients.map((ing, i) => `
    <tr>
      <td><input class="name" type="text" value="${ingredientLabel(ing)}" data-ing="${i}" data-field="name"></td>
      ${fields.map((f) => `<td><input type="number" step="any" value="${ing[f]}" data-ing="${i}" data-field="${f}"></td>`).join("")}
      <td><button type="button" class="remove" data-remove="${i}" title="✕">✕</button></td>
    </tr>`).join("");
  document.querySelectorAll("[data-ing]").forEach((el) => {
    el.addEventListener("input", () => {
      const ing = state.ingredients[+el.dataset.ing];
      if (el.dataset.field === "name") ing.name = el.value;
      else ing[el.dataset.field] = el.value === "" ? "" : parseFloat(el.value);
      markStale();
    });
  });
  document.querySelectorAll("[data-remove]").forEach((el) => {
    el.addEventListener("click", () => {
      state.ingredients.splice(+el.dataset.remove, 1);
      markStale();
      renderIngredients();
    });
  });
}

/* --- Pyodide + scipy.optimize.linprog (HiGHS), lazy-loaded on
   first Solve so the page itself opens instantly. The Python core
   below is the modern counterpart of Claudio's two-phase simplex
   (lines 300-1440 of orazio3.bas). --- */
let pyodideReady = null;
function ensurePyodide() {
  if (!pyodideReady) {
    pyodideReady = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js";
      script.onload = async () => {
        try {
          const pyodide = await loadPyodide({
            indexURL: "https://cdn.jsdelivr.net/pyodide/v0.26.4/full/"
          });
          await pyodide.loadPackage("scipy");
          resolve(pyodide);
        } catch (e) { reject(e); }
      };
      script.onerror = reject;
      document.head.appendChild(script);
    });
  }
  return pyodideReady;
}

const PYTHON_SOLVER = `
import json
from scipy.optimize import linprog

def _build(m):
    A_ub, b_ub = [], []
    for con in m["constraints"]:
        row = [ing[con["key"]] for ing in m["ingredients"]]
        if con["sense"] == "max":
            A_ub.append(row); b_ub.append(con["bound"])
        else:
            A_ub.append([-v for v in row]); b_ub.append(-con["bound"])
    bounds = [(ing.get("min") or 0, ing.get("max")) for ing in m["ingredients"]]
    return A_ub, b_ub, bounds

def solve_ration(model_json):
    m = json.loads(model_json)
    c = [ing["price"] for ing in m["ingredients"]]
    A_ub, b_ub, bounds = _build(m)
    res = linprog(c, A_ub=A_ub, b_ub=b_ub, bounds=bounds, method="highs")
    if not res.success:
        return json.dumps({"feasible": False, "message": str(res.message)})
    return json.dumps({"feasible": True, "result": float(res.fun),
                       "x": [float(v) for v in res.x]})

def stability_ration(model_json):
    # The three analyses of Claudio's 1986 program, as in notebook
    # 03-stabilita-sensitivity: entry thresholds from the reduced
    # costs (lower-bound marginals), price stability ranges by
    # bisection re-solves, constraint shadow prices from the
    # inequality marginals (sign flipped: cost of tightening the
    # constraint by one unit, for both senses).
    m = json.loads(model_json)
    ings = m["ingredients"]
    prices = [ing["price"] for ing in ings]
    A_ub, b_ub, bounds = _build(m)
    def solve(c):
        return linprog(c, A_ub=A_ub, b_ub=b_ub, bounds=bounds, method="highs")
    res = solve(prices)
    if not res.success:
        return json.dumps({"feasible": False})
    x = [float(v) for v in res.x]
    eps = 1e-6
    entry, ranges = [], []
    support0 = tuple(i for i, v in enumerate(x) if v > eps)
    def same_mix(idx, mult):
        c = list(prices); c[idx] = prices[idx] * mult
        r = solve(c)
        return r.success and tuple(i for i, v in enumerate(r.x) if v > eps) == support0
    def edge(idx, same, diff):
        for _ in range(40):
            mid = (same + diff) / 2
            if same_mix(idx, mid):
                same = mid
            else:
                diff = mid
        return same
    for i, ing in enumerate(ings):
        lo_bound = ing.get("min") or 0
        if x[i] <= lo_bound + eps:
            # At its lower bound: reduced cost = price drop needed
            # before it enters (or grows past its minimum).
            entry.append({"index": i, "price": prices[i],
                          "threshold": prices[i] - float(res.lower.marginals[i])})
        if x[i] > eps:
            if prices[i] > 0:
                lo = edge(i, 1.0, 0.05) if not same_mix(i, 0.05) else 0.05
                hi = edge(i, 1.0, 5.0) if not same_mix(i, 5.0) else 5.0
                ranges.append({"index": i, "price": prices[i],
                               "low": prices[i] * lo, "high": prices[i] * hi,
                               "low_open": lo <= 0.05, "high_open": hi >= 5.0})
            else:
                ranges.append({"index": i, "price": prices[i],
                               "low": None, "high": None,
                               "low_open": False, "high_open": False})
    shadow = []
    for con, marg in zip(m["constraints"], res.ineqlin.marginals):
        total = sum(ing[con["key"]] * v for ing, v in zip(ings, x))
        shadow.append({"key": con["key"], "sense": con["sense"],
                       "bound": con["bound"], "total": total,
                       "binding": abs(total - con["bound"]) < 1e-6,
                       "shadow": float(-marg)})
    return json.dumps({"feasible": True, "result": float(res.fun), "x": x,
                       "entry": entry, "ranges": ranges, "shadow": shadow})
`;

async function solve() {
  const box = $("#result");
  const firstLoad = !pyodideReady;
  box.innerHTML = `<p>${firstLoad ? t().loading : t().solving}</p>`;
  try {
    const pyodide = await ensurePyodide();
    if (!pyodide.globals.get("solve_ration")) {
      await pyodide.runPythonAsync(PYTHON_SOLVER);
    }
    const model = {
      constraints: state.constraints,
      ingredients: state.ingredients.map((ing) => ({
        price: +ing.price || 0,
        SS: +ing.SS || 0, PG: +ing.PG || 0, FG: +ing.FG || 0, UFL: +ing.UFL || 0,
        min: +ing.min || 0,
        max: (ing.max === "" || ing.max == null || !isFinite(ing.max)) ? null : +ing.max
      }))
    };
    const out = pyodide.globals.get("solve_ration")(JSON.stringify(model));
    const res = JSON.parse(out);
    lastResult = res.feasible
      ? state.ingredients.map((ing, i) => ({ ing, kg: res.x[i] || 0 }))
      : null;
    lastModel = res.feasible ? model : null;
    lastStability = null;
    $("#stability").disabled = !res.feasible;
    $("#print-pdf").disabled = !res.feasible;
    $("#stability-panel").innerHTML = "";
    renderResult(res);
  } catch (e) {
    $("#print-pdf").disabled = true;
    box.innerHTML = `<p class="bad">${t().infeasible}</p>`;
    console.error(e);
  }
}

/* Distinct colour per ingredient (stable by position in the
   ingredient list, so an ingredient keeps its colour between
   solves). Hand-rolled SVG donut — no chart dependency needed
   for one pie. */
const PALETTE = ["#4a7c2f", "#e3a72f", "#8a5a2b", "#c96f2e", "#5b8e7d",
  "#bc4749", "#386641", "#f2cc8f", "#6d597a", "#118ab2", "#ef476f",
  "#ffd166", "#06d6a0", "#9b5de5", "#f15bb5", "#00bbf9"];
const ingredientColor = (ing) =>
  PALETTE[Math.max(0, state.ingredients.indexOf(ing)) % PALETTE.length];
const escapeHtml = (s) => String(s).replace(/[&<>"']/g,
  (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function pieChart(rows, totalKg) {
  if (!rows.length || !(totalKg > 0)) {
    return `<p class="hint">${t().chartEmpty}</p>`;
  }
  const cx = 110, cy = 110, r = 100, rIn = 55;
  const pt = (radius, angle) =>
    `${(cx + radius * Math.cos(angle)).toFixed(2)},${(cy + radius * Math.sin(angle)).toFixed(2)}`;
  let angle = -Math.PI / 2;
  const slices = rows.map((row) => {
    const frac = row.kg / totalKg;
    const start = angle;
    angle += frac * 2 * Math.PI;
    const label = `${escapeHtml(ingredientLabel(row.ing))}: ${fmt(row.kg)} kg (${fmt(100 * frac, 1)}%)`;
    const color = ingredientColor(row.ing);
    if (rows.length === 1) {
      return `<circle cx="${cx}" cy="${cy}" r="${(r + rIn) / 2}" fill="none"
        stroke="${color}" stroke-width="${r - rIn}"><title>${label}</title></circle>`;
    }
    const large = frac > 0.5 ? 1 : 0;
    const d = `M ${pt(r, start)} A ${r},${r} 0 ${large} 1 ${pt(r, angle)} ` +
      `L ${pt(rIn, angle)} A ${rIn},${rIn} 0 ${large} 0 ${pt(rIn, start)} Z`;
    return `<path d="${d}" fill="${color}" stroke="#fffdf7" stroke-width="2"><title>${label}</title></path>`;
  }).join("");
  const legend = rows.map((row) => `
    <li><span class="swatch" style="background:${ingredientColor(row.ing)}"></span>
      ${escapeHtml(ingredientLabel(row.ing))} — ${fmt(row.kg)} kg (${fmt(100 * row.kg / totalKg, 1)}%)</li>`).join("");
  return `
    <h3>${t().chartTitle}</h3>
    <div class="pie-wrap">
      <svg class="pie" viewBox="0 0 220 220" role="img" aria-label="${t().chartTitle}">
        ${slices}
        <text x="${cx}" y="${cy - 4}" text-anchor="middle" class="pie-total">${fmt(totalKg, 1)} kg</text>
        <text x="${cx}" y="${cy + 16}" text-anchor="middle" class="pie-perday">${t().perDay}</text>
      </svg>
      <ul class="pie-legend">${legend}</ul>
    </div>`;
}

function renderResult(res) {
  const box = $("#result");
  if (!res || !res.feasible) {
    box.innerHTML = `<p class="bad">${t().infeasible}</p>`;
    return;
  }
  const rows = lastResult.filter((r) => r.kg > 1e-6)
    .sort((a, b) => b.kg - a.kg);
  const maxKg = Math.max(...rows.map((r) => r.kg));
  const totalKg = rows.reduce((s, r) => s + r.kg, 0);
  const bars = rows.map((r) => `
    <div class="bar-row">
      <span>${ingredientLabel(r.ing)}</span>
      <span class="bar-track"><span class="bar-fill" style="display:block;width:${(100 * r.kg / maxKg).toFixed(1)}%;background:${ingredientColor(r.ing)}"></span></span>
      <span>${fmt(r.kg)} kg · ${fmt(r.kg * r.ing.price, 0)}</span>
    </div>`).join("");
  const checks = state.constraints.map((c) => {
    const total = lastResult.reduce((s, r) => s + r.kg * (+r.ing[c.key] || 0), 0);
    const ok = c.sense === "max" ? total <= c.bound + 1e-6 : total >= c.bound - 1e-6;
    return `<tr><td>${t().nutrientNames[c.key]}</td><td>${fmt(total)}</td>
      <td>${c.sense === "max" ? "≤" : "≥"} ${fmt(c.bound)}</td>
      <td class="${ok ? "ok" : "bad"}">${ok ? "✓" : "✗"}</td></tr>`;
  }).join("");
  box.innerHTML = `
    <p class="total-cost">${t().totalCost}: ${fmt(res.result, 0)} ${t().perDay}
      <small>(${fmt(totalKg)} kg)</small></p>
    ${pieChart(rows, totalKg)}
    ${bars}
    <h3>${t().nutrientCheck}</h3>
    <table><thead><tr><th>${t().nutrient}</th><th>${t().total}</th>
      <th>${t().boundCol}</th><th></th></tr></thead><tbody>${checks}</tbody></table>`;
}

async function stability() {
  const panel = $("#stability-panel");
  if (!lastModel) {
    panel.innerHTML = `<p class="hint">${t().stabilityStale}</p>`;
    return;
  }
  panel.innerHTML = `<p>${t().computingStability}</p>`;
  try {
    const pyodide = await ensurePyodide();
    if (!pyodide.globals.get("stability_ration")) {
      await pyodide.runPythonAsync(PYTHON_SOLVER);
    }
    const out = pyodide.globals.get("stability_ration")(JSON.stringify(lastModel));
    lastStability = JSON.parse(out);
    renderStability();
  } catch (e) {
    panel.innerHTML = `<p class="bad">${t().infeasible}</p>`;
    console.error(e);
  }
}

function renderStability() {
  const panel = $("#stability-panel");
  const s = lastStability;
  if (!s || !s.feasible) { panel.innerHTML = ""; return; }
  const name = (i) => escapeHtml(ingredientLabel(state.ingredients[i]));
  const entryRows = s.entry.map((e) => `
    <tr><td>${name(e.index)}</td><td>${fmt(e.price, 1)}</td>
      <td><b>${fmt(e.threshold, 1)}</b></td></tr>`).join("");
  const rangeRows = s.ranges.map((r) => `
    <tr><td>${name(r.index)}</td><td>${fmt(r.price, 1)}</td>
      <td>${r.low == null ? "—" : (r.low_open ? "≤ " : "") + fmt(r.low, 1)}</td>
      <td>${r.high == null ? "—" : (r.high_open ? "≥ " : "") + fmt(r.high, 1)}</td></tr>`).join("");
  const shadowRows = s.shadow.map((c) => `
    <tr><td>${t().nutrientNames[c.key]}</td><td>${fmt(c.total)}</td>
      <td>${c.sense === "max" ? "≤" : "≥"} ${fmt(c.bound)}</td>
      <td>${c.binding ? t().binding : t().slack}</td>
      <td><b>${fmt(c.shadow, 1)}</b></td></tr>`).join("");
  panel.innerHTML = `
    <h3>${t().stabilityTitle}</h3>
    <p class="hint">${t().stabilityHint}</p>
    <h4>${t().entryTitle}</h4>
    <p class="hint">${t().entryHint}</p>
    ${s.entry.length
      ? `<table><thead><tr><th>${t().colIngredient}</th><th>${t().colCurrentPrice}</th>
           <th>${t().colThreshold}</th></tr></thead><tbody>${entryRows}</tbody></table>`
      : `<p class="hint">${t().entryNone}</p>`}
    <h4>${t().rangeTitle}</h4>
    <p class="hint">${t().rangeHint}</p>
    <table><thead><tr><th>${t().colIngredient}</th><th>${t().colCurrentPrice}</th>
      <th>${t().colDecreasesTo}</th><th>${t().colIncreasesTo}</th></tr></thead>
      <tbody>${rangeRows}</tbody></table>
    <h4>${t().shadowTitle}</h4>
    <p class="hint">${t().shadowHint}</p>
    <table><thead><tr><th>${t().nutrient}</th><th>${t().total}</th>
      <th>${t().boundCol}</th><th>${t().colStatus}</th><th>${t().colShadow}</th></tr></thead>
      <tbody>${shadowRows}</tbody></table>`;
}

/* --- PDF report (issue #14) ---
   Hand-rolled minimal PDF writer: no new dependency for one
   report, in the same spirit as the hand-rolled SVG donut.
   Standard Helvetica fonts with WinAnsi encoding cover the
   Italian accents; symbols outside WinAnsi (≤, ≥, ✓, emoji)
   are mapped to plain text or dropped by pdfText(). The same
   writer is duplicated in docs/mobile.html, which is a
   standalone single-file app. */
const PDF_WINANSI = { "À": 0xC0, "Á": 0xC1, "È": 0xC8, "É": 0xC9, "Ì": 0xCC,
  "Ò": 0xD2, "Ù": 0xD9, "à": 0xE0, "á": 0xE1, "è": 0xE8, "é": 0xE9, "ì": 0xEC,
  "ò": 0xF2, "ù": 0xF9, "©": 0xA9, "·": 0xB7, "—": 0x97, "–": 0x96, "‘": 0x91,
  "’": 0x92, "“": 0x93, "”": 0x94, "«": 0xAB, "»": 0xBB, "°": 0xB0 };
function pdfText(s) {
  return String(s)
    .replace(/≤/g, "<=").replace(/≥/g, ">=")
    .replace(/✓/g, "OK").replace(/✗/g, "X")
    .replace(/[^\x20-\x7EÀ-ÿ©·—–‘’“”«»°]/g, "")
    .replace(/\s+/g, " ").trim();
}
function createPdfDoc() {
  const W = 595.28, H = 841.89, M = 48, CW = W - 2 * M;
  const INK = "0.17 0.14 0.09 rg", GREEN = "0.29 0.49 0.18 rg",
    GREY = "0.35 0.31 0.23 rg";
  const pages = [];
  let ops = [], y = H - M;
  const estW = (s, size, bold) => pdfText(s).length * size * (bold ? 0.53 : 0.50);
  function newPage() { pages.push(ops); ops = []; y = H - M; }
  function ensure(h) { if (y - h < M) newPage(); }
  function drawText(s, x, size, bold, color) {
    const esc = pdfText(s).replace(/\\/g, "\\\\")
      .replace(/\(/g, "\\(").replace(/\)/g, "\\)");
    ops.push(`BT ${color} /${bold ? "F2" : "F1"} ${size} Tf ` +
      `${x.toFixed(1)} ${y.toFixed(1)} Td (${esc}) Tj ET`);
  }
  function line(str, { size = 11, bold = false, color = INK, gap = 6 } = {}) {
    ensure(size + gap);
    drawText(str, M, size, bold, color);
    y -= size + gap;
  }
  function para(str, { size = 10, bold = false, color = INK, gap = 8 } = {}) {
    const words = pdfText(str).split(" ");
    let cur = "";
    const flush = () => { if (cur) { line(cur, { size, bold, color, gap: 3 }); cur = ""; } };
    for (const w of words) {
      const cand = cur ? cur + " " + w : w;
      if (estW(cand, size, bold) <= CW || !cur) cur = cand;
      else { flush(); cur = w; }
    }
    flush();
    y -= gap;
  }
  function rule(gap = 12) {
    ensure(gap + 2);
    ops.push(`0.85 0.80 0.70 RG 0.7 w ${M} ${y.toFixed(1)} m ` +
      `${(W - M).toFixed(1)} ${y.toFixed(1)} l S`);
    y -= gap;
  }
  function table(headers, rows, widths, aligns, boldLast = false) {
    const size = 9.5, rowH = 15;
    const xs = []; let x = M;
    widths.forEach((w) => { xs.push(x); x += w; });
    const drawRow = (cells, bold) => {
      cells.forEach((c, i) => {
        let s = pdfText(c);
        const maxW = widths[i] + 6;
        if (estW(s, size, bold) > maxW) {
          while (s.length && estW(s + "...", size, bold) > maxW) s = s.slice(0, -1);
          s += "...";
        }
        const cx = aligns[i] === "r"
          ? xs[i] + widths[i] - estW(s, size, bold) - 4 : xs[i] + 2;
        drawText(s, cx, size, bold, INK);
      });
      y -= rowH;
    };
    const header = () => {
      ensure(rowH * 2);
      drawRow(headers, true);
      ops.push(`0.29 0.49 0.18 RG 1 w ${M} ${(y + 4).toFixed(1)} m ` +
        `${(W - M).toFixed(1)} ${(y + 4).toFixed(1)} l S`);
      y -= 4;
    };
    header();
    rows.forEach((r, i) => {
      if (y - rowH < M) { newPage(); header(); }
      drawRow(r, boldLast && i === rows.length - 1);
    });
    y -= 8;
  }
  function finish() {
    pages.push(ops);
    const objects = [];
    const pageIds = [], contentIds = [];
    let nextId = 5;
    pages.forEach(() => { pageIds.push(nextId++); contentIds.push(nextId++); });
    objects[1] = "<< /Type /Catalog /Pages 2 0 R >>";
    objects[2] = `<< /Type /Pages /Kids [${pageIds.map((i) => i + " 0 R").join(" ")}] /Count ${pages.length} >>`;
    objects[3] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>";
    objects[4] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>";
    pages.forEach((pageOps, i) => {
      objects[pageIds[i]] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] ` +
        `/Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentIds[i]} 0 R >>`;
      objects[contentIds[i]] = { stream: pageOps.join("\n") };
    });
    const enc = (s) => {
      const b = [];
      for (const ch of s) {
        const c = ch.codePointAt(0);
        b.push(PDF_WINANSI[ch] ?? (c < 256 ? c : 0x3F));
      }
      return new Uint8Array(b);
    };
    const chunks = []; let len = 0;
    const push = (bytes) => { chunks.push(bytes); len += bytes.length; };
    push(enc("%PDF-1.4\n"));
    const offsets = [0];
    for (let i = 1; i < nextId; i++) {
      offsets[i] = len;
      const o = objects[i];
      if (o && o.stream !== undefined) {
        const sb = enc(o.stream);
        push(enc(`${i} 0 obj\n<< /Length ${sb.length} >>\nstream\n`));
        push(sb);
        push(enc("\nendstream\nendobj\n"));
      } else {
        push(enc(`${i} 0 obj\n${o}\nendobj\n`));
      }
    }
    const xrefPos = len;
    let xref = `xref\n0 ${nextId}\n0000000000 65535 f \n`;
    for (let i = 1; i < nextId; i++) {
      xref += String(offsets[i]).padStart(10, "0") + " 00000 n \n";
    }
    push(enc(xref));
    push(enc(`trailer\n<< /Size ${nextId} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF\n`));
    const out = new Uint8Array(len);
    let p = 0;
    chunks.forEach((c) => { out.set(c, p); p += c.length; });
    return out;
  }
  return { line, para, rule, table, finish, GREEN, GREY };
}

function printPdf() {
  if (!lastResult || !lastModel) return;
  const rows = lastResult.filter((r) => r.kg > 1e-6)
    .sort((a, b) => b.kg - a.kg);
  if (!rows.length) return;
  const totalKg = rows.reduce((s, r) => s + r.kg, 0);
  const totalCost = rows.reduce((s, r) => s + r.kg * r.ing.price, 0);
  const doc = createPdfDoc();
  doc.line(t().pdfTitle, { size: 20, bold: true, color: doc.GREEN, gap: 4 });
  doc.line(`${t().pdfDate} ${new Date().toLocaleString(lang === "it" ? "it-IT" : "en-GB")}`,
    { size: 9.5, color: doc.GREY, gap: 2 });
  doc.rule(14);
  doc.line(t().cowTitle, { size: 13, bold: true, gap: 4 });
  doc.para(`${t().weight}: ${fmt(+$("#cow-weight").value || 0, 0)} kg · ` +
    `${t().milk}: ${fmt(+$("#cow-milk").value || 0, 1)} · ` +
    `${t().fat}: ${fmt(+$("#cow-fat").value || 0, 1)} %`, { size: 10.5 });
  doc.line(t().resultTitle, { size: 13, bold: true, gap: 4 });
  doc.table([t().colIngredient, t().colKg, "%", t().colCost],
    rows.map((r) => [ingredientLabel(r.ing), fmt(r.kg),
      fmt(100 * r.kg / totalKg, 1), fmt(r.kg * r.ing.price, 0)])
      .concat([[t().total, fmt(totalKg), fmt(100, 1), fmt(totalCost, 0)]]),
    [210, 90, 70, 129.28], ["l", "r", "r", "r"], true);
  doc.line(`${t().totalCost}: ${fmt(totalCost, 0)} ${t().perDay} (${fmt(totalKg)} kg)`,
    { size: 12, bold: true, gap: 8 });
  doc.line(t().nutrientCheck, { size: 13, bold: true, gap: 4 });
  doc.table([t().nutrient, t().total, t().boundCol, ""],
    state.constraints.map((c) => {
      const total = lastResult.reduce((s, r) => s + r.kg * (+r.ing[c.key] || 0), 0);
      const ok = c.sense === "max" ? total <= c.bound + 1e-6 : total >= c.bound - 1e-6;
      return [t().nutrientNames[c.key], fmt(total),
        `${c.sense === "max" ? "≤" : "≥"} ${fmt(c.bound)} ${t().units[c.key]}`,
        ok ? "✓" : "✗"];
    }),
    [210, 90, 129.28, 70], ["l", "r", "l", "r"]);
  const s = lastStability;
  if (s && s.feasible) {
    const name = (i) => ingredientLabel(state.ingredients[i]);
    doc.line(t().stabilityTitle, { size: 13, bold: true, gap: 4 });
    doc.para(t().stabilityHint, { size: 9.5 });
    doc.line(t().entryTitle, { size: 11.5, bold: true, gap: 3 });
    doc.para(t().entryHint, { size: 9 });
    if (s.entry.length) {
      doc.table([t().colIngredient, t().colCurrentPrice, t().colThreshold],
        s.entry.map((e) => [name(e.index), fmt(e.price, 1), fmt(e.threshold, 1)]),
        [210, 140, 149.28], ["l", "r", "r"]);
    } else {
      doc.para(t().entryNone, { size: 10 });
    }
    doc.line(t().rangeTitle, { size: 11.5, bold: true, gap: 3 });
    doc.para(t().rangeHint, { size: 9 });
    doc.table([t().colIngredient, t().colCurrentPrice, t().colDecreasesTo, t().colIncreasesTo],
      s.ranges.map((r) => [name(r.index), fmt(r.price, 1),
        r.low == null ? "—" : (r.low_open ? "≤ " : "") + fmt(r.low, 1),
        r.high == null ? "—" : (r.high_open ? "≥ " : "") + fmt(r.high, 1)]),
      [170, 110, 110, 109.28], ["l", "r", "r", "r"]);
    doc.line(t().shadowTitle, { size: 11.5, bold: true, gap: 3 });
    doc.para(t().shadowHint, { size: 9 });
    doc.table([t().nutrient, t().total, t().boundCol, t().colStatus, t().colShadow],
      s.shadow.map((c) => [t().nutrientNames[c.key], fmt(c.total),
        `${c.sense === "max" ? "≤" : "≥"} ${fmt(c.bound)}`,
        c.binding ? t().binding : t().slack, fmt(c.shadow, 1)]),
      [140, 75, 85, 75, 124.28], ["l", "r", "l", "l", "r"]);
  }
  doc.rule(10);
  doc.para(t().footer, { size: 8.5, color: doc.GREY });
  const blob = new Blob([doc.finish()], { type: "application/pdf" });
  const a = document.createElement("a");
  const stamp = new Date().toISOString().slice(0, 16).replace(/[:T]/g, "-");
  a.href = URL.createObjectURL(blob);
  a.download = `${lang === "it" ? "orazio-razione" : "orazio-ration"}-${stamp}.pdf`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

function applyLanguage() {
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    el.textContent = t()[el.dataset.i18n];
  });
  $("#lang-it").classList.toggle("active", lang === "it");
  $("#lang-en").classList.toggle("active", lang === "en");
  renderRequirements();
  renderConstraints();
  renderIngredients();
  if (lastResult) renderResult({ feasible: true, result:
    lastResult.reduce((s, r) => s + r.kg * r.ing.price, 0) });
  if (lastStability) renderStability();
}

$("#lang-it").addEventListener("click", () => {
  lang = "it"; localStorage.setItem("orazio-lang", lang); applyLanguage();
});
$("#lang-en").addEventListener("click", () => {
  lang = "en"; localStorage.setItem("orazio-lang", lang); applyLanguage();
});
["cow-weight", "cow-milk", "cow-fat"].forEach((id) =>
  $("#" + id).addEventListener("input", renderRequirements));
$("#apply-req").addEventListener("click", () => {
  const r = requirements();
  state.constraints.forEach((c) => { c.bound = Math.round(r[c.key] * 100) / 100; });
  markStale();
  renderConstraints();
});
$("#add-ingredient").addEventListener("click", () => {
  state.ingredients.push({ code: "", name: t().newIngredient, price: 100,
    SS: 0.9, PG: 0.1, FG: 0.1, UFL: 0.8, min: 0, max: "" });
  markStale();
  renderIngredients();
});
$("#reset").addEventListener("click", () => {
  state = structuredClone(EXAMPLE);
  renderConstraints(); renderIngredients(); solve();
});
$("#solve").addEventListener("click", solve);
$("#print-pdf").addEventListener("click", printPdf);
$("#stability").addEventListener("click", stability);

applyLanguage();
$("#result").innerHTML = `<p class="hint">${t().chartEmpty} ${t().solve} ↑</p>`;
