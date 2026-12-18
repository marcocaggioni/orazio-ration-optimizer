# Plan — from `orazio3.bas` (1986) to a modern web tool

## What the original program does

`legacy/orazio3.bas` (version 15.05.86, Associazione Italiana
Allevatori, 683 lines) is a menu-driven least-cost ration
formulator. Reading it end to end, the model is:

- **Decision variables:** kg/day of each of N ingredients.
- **Objective:** minimize total cost `Σ priceᵢ·xᵢ` ("COSTO MINIMO").
- **Constraints ("costrizioni"):** M rows, the first L of type `<`,
  then G of type `>` (L + G = M). Each row has technical
  coefficients per ingredient and a bound. Single-ingredient caps
  are expressed as extra `<` rows with a single 1 coefficient.
- **Solver:** a hand-written two-phase simplex on a dense tableau
  (lines 300–1440): slack variables for `<` rows, surplus +
  artificial variables for `>` rows, phase 1 minimizes the sum of
  artificials ("IL PROBLEMA E' INSOLUBILE" if it cannot reach
  zero), phase 2 optimizes cost. Pivot choice is most-negative
  reduced cost with a minimum-ratio test; ε = 1e-5.
- **Outputs beyond the mix:** surplus on constraints, marginal
  costs (shadow prices, line 970), threshold/entry prices for
  ingredients not in the solution ("ANALISI DELLA SOLUZIONE",
  line 3060), and a stability/sensitivity range for prices
  ("STABILITA' DELLA SOLUZIONE", line 3300).
- **Requirement calculator** ("CALCOLO FABBISOGNI", line 6000):
  from body weight, milk litres and fat % it computes dry-matter
  intake (SSI), energy (UFL), crude protein (FPG) and crude fibre
  (FG) requirements.
- **Feed energy estimation** ("STIMA ENERGIA ALIMENTI", line 13000):
  UFL from chemical composition, with different formulas for
  forages, mixes, oilseed cakes and concentrates.
- **Persistence:** problems saved as `.ora` files (format decoded
  in `legacy/README.md`), plus routines to add ingredients and
  constraints and to edit coefficients, bounds and prices.

The same engine was also used for sire selection: `TORI20.ORA`
chooses doses of 20 bulls minimizing cost subject to genetic-index
floors — a nice proof that the LP core was generic.

## Mapping to the modern app

| 1986 BASIC | Modern web app (`docs/`) |
|---|---|
| Menu 1: enter title, M, N, L, G, names, coefficients, bounds, prices | Editable tables for ingredients (price, SS/PG/FG/UFL coefficients, min/max kg) and nutrient constraints |
| `<` rows first, then `>` rows | Constraint sense shown as ≤ / ≥; caps become per-ingredient max bounds (mathematically identical) |
| Two-phase simplex, hand-written | `scipy.optimize.linprog` (HiGHS) in Python, running in the browser via Pyodide |
| Menu 9: requirement formulas | Same formulas verbatim in JS, with one-click apply to constraints |
| Menu 2/4: solution, surplus, minimum cost | Result panel: mix bars, kg and cost per ingredient, nutrient totals vs bounds with ✓/✗ |
| `.ora` saved problems | `NVIT30.ORA` decoded and preloaded as the example |
| Italian UI | Bilingual IT/EN toggle (browser-language default, persisted) |

The preloaded example is not invented: `NVIT30.ORA` decodes to a
600 kg cow, 30 L milk, 3.5% fat — Claudio's requirement formulas
reproduce its bounds exactly (SSI 20.3, PG 3.1, FG 3.45, UFL 18.7).
It solves to a minimum cost of 5,958.17 (presumably lire/day).

## Framework choice

GitHub Pages serves **static files only**, so a conventional
Streamlit app (which needs a Python server) cannot run there;
Streamlit Community Cloud would be separate hosting. Options
considered:

1. **Pyodide + SciPy (chosen).** Python compiled to WebAssembly
   runs in the browser; `scipy.optimize.linprog` with HiGHS is a
   production-grade LP solver, and the computational core stays in
   readable Python that Marco can extend. A lightweight custom
   HTML/CSS/JS front end gives full control over the bilingual UI.
   Cost: first Solve downloads Pyodide + SciPy (a few MB, seconds),
   so it is lazy-loaded behind a friendly bilingual loading message
   and the page itself opens instantly.
2. **stlite** (Streamlit-in-the-browser via Pyodide): a
   Streamlit-style UI with no server, but heavier, and less control
   over a custom bilingual interface.
3. **A JavaScript LP solver** (e.g. jsLPSolver, Unlicense — checked
   per Marco's open-source-first rule): smallest and fastest to
   load, but the core would not be Python. Kept as the documented
   fallback if Pyodide load time ever becomes a problem.

Deployment is a GitHub Actions workflow publishing `docs/` to
GitHub Pages on every push to `main`.

## Possible next steps

- Port the remaining original routines: marginal costs / shadow
  prices (HiGHS duals via SciPy marginals), threshold prices,
  stability ranges, and the feed-energy (UFL) estimator.
- Import/export of `.ora` files in the browser, so Claudio's other
  saved problems (and the sire-selection ones) load directly.
- A modern ingredient library with current prices and nutrients,
  keeping the 1986 example as the historical preset.
- Save/share rations via URL parameters or JSON download.
