# ⚡ marimo/ — App reattiva / Reactive app

🇮🇹 `orazio_app.py` è un notebook **marimo** reattivo e bilingue:
slider per peso, latte e grasso della vacca; fabbisogni con le
formule di Claudio (`orazio3.bas` righe 6120–6200); razione a
costo minimo con `scipy.optimize.linprog` (HiGHS) sugli ingredienti
NVIT30; grafici di composizione e fabbisogni vs fornito. Muovi uno
slider e tutto si aggiorna da solo.

- **Dal vivo (WebAssembly, nel browser):**
  https://marcocaggioni.github.io/orazio-ration-optimizer/marimo/
  — esportata dal workflow Pages con
  `marimo export html-wasm marimo/orazio_app.py -o _site/marimo --mode run`.
  Il primo caricamento scarica il runtime Python: qualche secondo.
- **In locale:** `marimo edit marimo/orazio_app.py` oppure
  `marimo run marimo/orazio_app.py` (dipendenze dichiarate
  nell'intestazione PEP 723 del file: marimo, scipy, matplotlib).

🇬🇧 `orazio_app.py` is a reactive, bilingual **marimo** notebook:
sliders for cow weight, milk and fat; requirements from Claudio's
formulas (`orazio3.bas` lines 6120–6200); least-cost ration via
`scipy.optimize.linprog` (HiGHS) on the NVIT30 ingredients;
composition and requirements-vs-supplied charts. Move a slider and
everything updates by itself.

- **Live (WebAssembly, in the browser):**
  https://marcocaggioni.github.io/orazio-ration-optimizer/marimo/
  — exported by the Pages workflow with
  `marimo export html-wasm marimo/orazio_app.py -o _site/marimo --mode run`.
  First load downloads the Python runtime: a few seconds.
- **Locally:** `marimo edit marimo/orazio_app.py` or
  `marimo run marimo/orazio_app.py` (dependencies declared in the
  file's PEP 723 header: marimo, scipy, matplotlib).
