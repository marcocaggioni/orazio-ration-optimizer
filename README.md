# 🐄 Orazio — Least-Cost Dairy Ration Optimizer

**▶ Try it live / Provalo dal vivo:** https://marcocaggioni.github.io/orazio-ration-optimizer/

## 🇮🇹 Per Claudio

Ciao Babbo,

nel 1986 hai scritto `orazio3.bas`: un programma in QBasic, per
l'Associazione Italiana Allevatori, che formulava la razione più
economica per le vacche da latte con la programmazione lineare —
il metodo del simplesso a due fasi, scritto a mano, riga per riga,
con le «costrizioni» di tipo `<` e `>`, i coefficienti tecnici, i
prezzi, i costi marginali e persino l'analisi di stabilità della
soluzione.

Quarant'anni dopo mi hai mandato la cartella `qb45i` con quel codice.
L'ho data al mio assistente AI (Muse) e gli ho chiesto di
riportarla in vita. Questo repository è il risultato: il tuo codice
originale è conservato parola per parola in [`legacy/`](legacy/),
e sopra la stessa matematica gira ora uno strumento web moderno,
bilingue italiano/inglese, che chiunque può aprire dal browser.

L'esempio precaricato è il tuo file salvato `NVIT30.ORA`: una vacca
di 600 kg, 30 litri di latte al 3,5% di grasso. Le tue formule dei
fabbisogni (SSI, UFL, PG, FG) sono ancora lì, identiche. La razione
ottimale che trova oggi — silomais 25 kg, mais 4,5 kg, cotone
2,14 kg, soia 2,03 kg, polpe 2 kg, girasole 1,5 kg, paglia 2,2 kg,
costo minimo 5.958 (lire) al giorno — è la stessa che avrebbe
trovato il tuo programma in una finestra DOS.

La matematica era già giusta nel 1986. È cambiata solo la finestra.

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

In December 2026 Claudio emailed his son Marco the old `qb45i`
folder. Marco asked his AI assistant to revive it as a modern tool.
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

## Credits and license

Original program © **Claudio Caggioni** (1986), preserved in
`legacy/` with his family's permission. New code in this repository
is MIT-licensed (see `LICENSE`). Pyodide (MPL-2.0) and SciPy
(BSD-3-Clause) are loaded from CDN at runtime. Demonstration tool:
always check rations with a qualified nutritionist.
