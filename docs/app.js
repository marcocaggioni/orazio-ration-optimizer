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
    footer: "Codice originale © Claudio Caggioni (1986), conservato in legacy/. Interfaccia moderna realizzata con l'aiuto di Muse, l'assistente AI di Marco. Calcolo in Python nel browser (Pyodide + SciPy/HiGHS). Strumento dimostrativo: verificare sempre le razioni con un nutrizionista.",
    perDay: "al giorno", totalCost: "Costo minimo",
    colIngredient: "Ingrediente", colKg: "kg/giorno", colCost: "Costo",
    nutrientCheck: "Verifica dei nutrienti", total: "Totale", boundCol: "Vincolo",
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
    footer: "Original code © Claudio Caggioni (1986), preserved in legacy/. Modern interface built with the help of Muse, Marco's AI assistant. Computation in Python in the browser (Pyodide + SciPy/HiGHS). Demonstration tool: always check rations with a nutritionist.",
    perDay: "per day", totalCost: "Minimum cost",
    colIngredient: "Ingredient", colKg: "kg/day", colCost: "Cost",
    nutrientCheck: "Nutrient check", total: "Total", boundCol: "Constraint",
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
    });
  });
  document.querySelectorAll("[data-remove]").forEach((el) => {
    el.addEventListener("click", () => {
      state.ingredients.splice(+el.dataset.remove, 1);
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

def solve_ration(model_json):
    m = json.loads(model_json)
    c = [ing["price"] for ing in m["ingredients"]]
    A_ub, b_ub = [], []
    for con in m["constraints"]:
        row = [ing[con["key"]] for ing in m["ingredients"]]
        if con["sense"] == "max":
            A_ub.append(row); b_ub.append(con["bound"])
        else:
            A_ub.append([-v for v in row]); b_ub.append(-con["bound"])
    bounds = [(ing.get("min") or 0, ing.get("max")) for ing in m["ingredients"]]
    res = linprog(c, A_ub=A_ub, b_ub=b_ub, bounds=bounds, method="highs")
    if not res.success:
        return json.dumps({"feasible": False, "message": str(res.message)})
    return json.dumps({"feasible": True, "result": float(res.fun),
                       "x": [float(v) for v in res.x]})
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
    renderResult(res);
  } catch (e) {
    box.innerHTML = `<p class="bad">${t().infeasible}</p>`;
    console.error(e);
  }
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
      <span class="bar-track"><span class="bar-fill" style="display:block;width:${(100 * r.kg / maxKg).toFixed(1)}%"></span></span>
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
    ${bars}
    <h3>${t().nutrientCheck}</h3>
    <table><thead><tr><th>${t().nutrient}</th><th>${t().total}</th>
      <th>${t().boundCol}</th><th></th></tr></thead><tbody>${checks}</tbody></table>`;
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
  renderConstraints();
});
$("#add-ingredient").addEventListener("click", () => {
  state.ingredients.push({ code: "", name: t().newIngredient, price: 100,
    SS: 0.9, PG: 0.1, FG: 0.1, UFL: 0.8, min: 0, max: "" });
  renderIngredients();
});
$("#reset").addEventListener("click", () => {
  state = structuredClone(EXAMPLE);
  renderConstraints(); renderIngredients(); solve();
});
$("#solve").addEventListener("click", solve);

applyLanguage();
$("#result").innerHTML = `<p class="hint">${t().solve} ↓</p>`;
