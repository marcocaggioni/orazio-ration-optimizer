# 🐄 Orazio — Least-Cost Dairy Ration Optimizer

**▶ Try it live / Provalo dal vivo:** https://marcocaggioni.github.io/orazio-ration-optimizer/

## 🇮🇹 Per Claudio

nel 1986 Claudio ha scritto `orazio3.bas`: un programma in QBasic, per
l'Associazione Italiana Allevatori, che formulava la razione più
economica per le vacche da latte con la programmazione lineare —
il metodo del simplesso a due fasi, scritto a mano, riga per riga,
con le «costrizioni» di tipo `<` e `>`, i coefficienti tecnici, i
prezzi, i costi marginali e persino l'analisi di stabilità della
soluzione.

Quarant'anni dopo abbiamo utilizzato quel codice, con l'aiuto di Muse e per riportarlo in vita. 
Questo repository è il risultato: il codice
originale è conservato parola per parola in [`legacy/`](legacy/),
e sopra la stessa matematica gira ora uno strumento web moderno,
bilingue italiano/inglese, che chiunque può aprire dal browser.

L'esempio precaricato è il file `NVIT30.ORA`: una vacca
di 600 kg, 30 litri di latte al 3,5% di grasso. Le formule dei
fabbisogni (SSI, UFL, PG, FG) sono ancora lì, identiche. La razione
ottimale che trova oggi — silomais 25 kg, mais 4,5 kg, cotone
2,14 kg, soia 2,03 kg, polpe 2 kg, girasole 1,5 kg, paglia 2,2 kg,
costo minimo 5.958 (lire) al giorno — è la stessa che avrebbe
trovato il programma in una finestra DOS.

La matematica e la stessa del 1986. È cambiata solo l'interfaccia.

— Marco

## 🇬🇧 The story

In 1986, **Claudio Caggioni** wrote `orazio3.bas` in QBasic for the
Associazione Italiana Allevatori (Italian Breeders' Association): a
least-cost dairy ration formulator based on linear programming. It
implements a two-phase simplex method by hand — tableau pivoting,
artificial variables for the `>` constraints, marginal costs
(shadow prices), threshold prices for ingredients to enter the
solution, a stability (sensitivity) analysis, a dairy requirement
calculator (dry-matter intake, energy in UFL, crude protein and
fibre from body weight, milk yield and fat %), and even an
energy-estimation routine for feeds from their chemical composition.

In December 2026 we revive it as a modern tool.
This repository is that revival:

- [`legacy/`](legacy/) — Claudio's original BASIC sources, preserved
  verbatim, plus saved problem files (`.ora`) and notes on the
  decoded file format.
- [`docs/`](docs/) — a bilingual (Italian/English) static web app,
  served by GitHub Pages. The computational core is **Python running
  in the browser** via [Pyodide](https://pyodide.org), calling
  `scipy.optimize.linprog` (HiGHS) — the modern descendant of the
  hand-written simplex. The front end is lightweight HTML/CSS/JS.
- [`PLAN.md`](PLAN.md) — how the 1986 model maps onto the modern
  app, the framework choices (why not Streamlit on GitHub Pages),
  and what could come next.

The preloaded example is Claudio's own saved problem `NVIT30.ORA`:
a 600 kg cow producing 30 litres of milk at 3.5% fat. It solves to
25 kg corn silage, 4.5 kg corn, 2.14 kg cottonseed, 2.03 kg soybean
meal, 2 kg beet pulp, 1.5 kg sunflower meal and 2.2 kg straw, at a
minimum cost of 5,958 (presumably lire) per day — verified against
SciPy/HiGHS both natively and in Pyodide.

## How it works

Minimize `Σ priceᵢ · xᵢ` over ingredient amounts `xᵢ ≥ 0`, subject
to nutrient constraints (dry matter ≤ bound; crude protein, crude
fibre and energy ≥ bounds) and per-ingredient min/max caps — exactly
Claudio's formulation, where the caps were extra `<` constraints.
Requirements can be computed from the cow (weight, milk, fat %) with
his original formulas and applied to the constraints with one click.
Everything is editable in the browser; solving is lazy-loaded so the
page opens instantly and Python/SciPy download on first Solve.

## Notebook Jupyter / Jupyter notebooks

Cinque notebook bilingui (0 panoramica, 1 fabbisogni, 2 ottimizzazione
1986 vs HiGHS, 3 stabilità, 4 report PDF) girano nel browser con
JupyterLite: https://marcocaggioni.github.io/orazio-ration-optimizer/lite/lab/index.html?path=00-panoramica-overview.ipynb
Un unico `notebooks/ration.json` (schema in `notebooks/SCHEMA.md`) fluisce
da notebook a notebook ed è modificabile nel file browser.

*Five bilingual notebooks (0 overview, 1 requirements, 2 optimization
1986 vs HiGHS, 3 stability, 4 PDF report) run in the browser via
JupyterLite (link above). One `notebooks/ration.json` (schema in
`notebooks/SCHEMA.md`) flows notebook to notebook and is editable in
the file browser.*

## Cinque modi di usare Orazio / Five ways to use Orazio

🗺️ **La mappa / The map:** https://marcocaggioni.github.io/orazio-ration-optimizer/mappa.html
— un JSON Canvas interattivo (file in [`canvas/`](canvas/), apribile
anche in Obsidian) che descrive le cinque versioni e le loro
relazioni. *An interactive JSON Canvas (file in [`canvas/`](canvas/),
also openable in Obsidian) describing the five versions and how
they relate.*

1. 🌐 **App web / Web app** — https://marcocaggioni.github.io/orazio-ration-optimizer/
   Lo strumento principale, ingredienti e vincoli modificabili.
   *The main tool, editable ingredients and constraints.*
2. 🖥️ **L'originale DOS 1986 / The 1986 DOS original** —
   https://marcocaggioni.github.io/orazio-ration-optimizer/originale.html
   Il vero `ORAQB1.EXE` di Claudio in DOSBox nel browser.
   *Claudio's actual `ORAQB1.EXE` in DOSBox in the browser.*
3. 📓 **Notebook JupyterLite** —
   https://marcocaggioni.github.io/orazio-ration-optimizer/lite/lab/index.html?path=00-panoramica-overview.ipynb
   La matematica spiegata ed eseguita in Python (vedi sopra).
   *The mathematics explained and run in Python (see above).*
4. 📱 **Versione mobile / Mobile version** —
   https://marcocaggioni.github.io/orazio-ration-optimizer/mobile.html
   Slider grandi, pensata per il telefono in stalla.
   *Big sliders, made for the phone in the barn.*
5. ⚡ **App marimo / marimo app** —
   https://marcocaggioni.github.io/orazio-ration-optimizer/marimo/
   Notebook reattivo: muovi gli slider, la razione si aggiorna da sola.
   *Reactive notebook: move the sliders, the ration updates itself.*

### Struttura del repository / Repository structure

- [`legacy/`](legacy/) — QBasic originale di Claudio / Claudio's original QBasic
- [`docs/`](docs/) — sito statico: app web, mappa, mobile, originale DOS / static site
- [`notebooks/`](notebooks/) — notebook JupyterLite 0–4 + `ration.json`
- [`marimo/`](marimo/) — app marimo reattiva / reactive marimo app
- [`canvas/`](canvas/) — la mappa JSON Canvas / the JSON Canvas map

## Credits and license

Original program © **Claudio Caggioni** (1986), preserved in
`legacy/` with his family's permission. New code in this repository
is MIT-licensed (see `LICENSE`). Pyodide (MPL-2.0), SciPy
(BSD-3-Clause) and Hesprs' JSON Canvas Viewer (MIT) are loaded from
CDN at runtime; the marimo app is exported to WebAssembly at build
time. Demonstration tool:
always check rations with a qualified nutritionist.
