# 🌐 docs/ — Il sito / The site

🇮🇹 Il front-end statico bilingue (IT/EN) servito da GitHub
Pages. Il workflow `.github/workflows/pages.yml` copia `docs/` nella
radice del sito e vi aggiunge la mappa JSON Canvas
(`canvas/orazio-map.canvas`), i notebook JupyterLite sotto `/lite/`
e l'app marimo sotto `/marimo/`.

| File | Cosa / What |
|---|---|
| `index.html` + `app.js` + `style.css` | App web principale: ingredienti/vincoli modificabili, Pyodide + SciPy/HiGHS / Main web app |
| `mappa.html` | Mappa interattiva dei cinque modi (JSON Canvas Viewer, MIT) / Interactive map of the five ways |
| `mobile.html` | Versione mobile touch-first, slider grandi / Touch-first mobile version |
| `originale.html` + `orazio.jsdos` | L'originale DOS del 1986 in DOSBox (js-dos) / The 1986 DOS original in DOSBox |

**Dal vivo:** https://marcocaggioni.github.io/orazio-ration-optimizer/

🇬🇧 The bilingual (IT/EN) static front end served by GitHub
Pages. The `.github/workflows/pages.yml` workflow copies `docs/` to
the site root and adds the JSON Canvas map
(`canvas/orazio-map.canvas`), the JupyterLite notebooks under
`/lite/` and the marimo app under `/marimo/`.
