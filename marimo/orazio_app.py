# /// script
# requires-python = ">=3.11"
# dependencies = [
#     "marimo",
#     "scipy",
#     "matplotlib",
# ]
# ///

import marimo

__generated_with = "0.26.1"
app = marimo.App(width="medium")


@app.cell
def _():
    import marimo as mo

    return (mo,)


@app.cell
def _(mo):
    mo.md(
        r"""
        # 🐄 Orazio — app marimo reattiva / reactive marimo app

        ## 🇮🇹
        Nel **1986 Claudio Caggioni** scrisse in QBasic un programma che
        formulava la razione più economica per le vacche da latte con la
        programmazione lineare. Qui la stessa matematica vive in un
        notebook **marimo reattivo**: muovi gli slider della vacca e
        fabbisogni, razione ottimale e grafici si aggiornano da soli.
        Ingredienti e prezzi sono quelli dell'esempio **NVIT30** di
        Claudio (vacca 600 kg, 30 L, 3,5% di grasso → costo minimo
        **5.958/giorno**, prezzi presumibilmente in lire/kg).

        [🏠 Pagina principale](https://marcocaggioni.github.io/orazio-ration-optimizer/) ·
        [🗺️ Mappa](https://marcocaggioni.github.io/orazio-ration-optimizer/mappa.html) ·
        [📱 Mobile](https://marcocaggioni.github.io/orazio-ration-optimizer/mobile.html) ·
        [🖥️ Originale 1986](https://marcocaggioni.github.io/orazio-ration-optimizer/originale.html) ·
        [📓 Notebook JupyterLite](https://marcocaggioni.github.io/orazio-ration-optimizer/lite/lab/index.html?path=00-panoramica-overview.ipynb)

        ## 🇬🇧
        In **1986 Claudio Caggioni** wrote a QBasic program that
        formulated the cheapest dairy ration by linear programming.
        Here the same mathematics lives in a **reactive marimo
        notebook**: move the cow sliders and requirements, optimal
        ration and charts update by themselves. Ingredients and prices
        are Claudio's **NVIT30** example (600 kg cow, 30 L, 3.5% fat →
        minimum cost **5,958/day**, prices presumably in lire/kg).
        """
    )
    return


@app.cell
def _():
    import math

    # NVIT30.ORA ingredients — identical to docs/app.js and
    # notebooks/ration.json. Coefficients per kg as-fed:
    # SS dry matter, PG crude protein, FG crude fibre, UFL energy.
    INGREDIENTS = [
        {"code": "SM", "it": "silomais", "en": "corn silage", "price": 70,
         "SS": 0.32, "PG": 0.027, "FG": 0.066, "UFL": 0.28, "max": 25},
        {"code": "PG", "it": "paglia (?)", "en": "straw (?)", "price": 120,
         "SS": 0.90, "PG": 0.038, "FG": 0.351, "UFL": 0.35, "max": 2.2},
        {"code": "MA", "it": "mais", "en": "corn", "price": 250,
         "SS": 0.71, "PG": 0.064, "FG": 0.018, "UFL": 0.85, "max": 4.5},
        {"code": "OR", "it": "orzo", "en": "barley", "price": 370,
         "SS": 0.86, "PG": 0.099, "FG": 0.039, "UFL": 0.93, "max": None},
        {"code": "SO", "it": "soia", "en": "soybean meal", "price": 420,
         "SS": 0.91, "PG": 0.441, "FG": 0.063, "UFL": 0.88, "max": None},
        {"code": "GI", "it": "girasole", "en": "sunflower meal", "price": 260,
         "SS": 0.89, "PG": 0.320, "FG": 0.203, "UFL": 0.71, "max": 1.5},
        {"code": "PB", "it": "polpe di bietola", "en": "beet pulp", "price": 290,
         "SS": 0.91, "PG": 0.091, "FG": 0.184, "UFL": 0.82, "max": 2},
        {"code": "M21", "it": "integratore (?)", "en": "supplement (?)", "price": 360,
         "SS": 0.87, "PG": 0.178, "FG": 0.109, "UFL": 0.82, "max": None},
        {"code": "CO", "it": "cotone", "en": "cottonseed", "price": 465,
         "SS": 0.93, "PG": 0.231, "FG": 0.167, "UFL": 1.22, "max": 3},
    ]
    PALETTE = ["#4a7c2f", "#e3a72f", "#8a5a2b", "#c96f2e", "#5b8e7d",
               "#bc4749", "#386641", "#f2cc8f", "#6d597a"]

    def requirements(weight_kg, milk_l_per_day, fat_pct):
        """Claudio's formulas, orazio3.bas lines 6120-6200."""
        def round1(x):  # INT(x*10+.5)/10 in QBasic
            return math.floor(x * 10 + 0.5) / 10
        ssi = round1(1.85 * weight_kg / 100
                     + 0.305 * fat_pct * milk_l_per_day / 3.5)
        fpg = round1((0.14 + 0.06 * weight_kg / 100)
                     + 0.087 * fat_pct * milk_l_per_day / 3.5)
        mcal = round1((1.28 * weight_kg / 100 + 2.1)
                      + 0.75 * fat_pct * milk_l_per_day / 3.5)
        fg = round(ssi * 0.17, 2)       # FG = 17% of SSI (NVIT30: 3.45)
        ufl = round(mcal / 1.73, 1)     # Mcal -> UFL (NVIT30 bound: 18.7)
        return {"SS": ssi, "PG": fpg, "FG": fg, "UFL": ufl}

    def solve_ration(req):
        """Least-cost LP via scipy.optimize.linprog (HiGHS) — the modern
        descendant of Claudio's hand-written two-phase simplex."""
        from scipy.optimize import linprog
        constraints = [("SS", "max", req["SS"]), ("PG", "min", req["PG"]),
                       ("FG", "min", req["FG"]), ("UFL", "min", req["UFL"])]
        c = [ing["price"] for ing in INGREDIENTS]
        a_ub, b_ub = [], []
        for key, sense, bound in constraints:
            row = [ing[key] for ing in INGREDIENTS]
            if sense == "max":
                a_ub.append(row); b_ub.append(bound)
            else:
                a_ub.append([-v for v in row]); b_ub.append(-bound)
        bounds = [(0, ing["max"]) for ing in INGREDIENTS]
        res = linprog(c, A_ub=a_ub, b_ub=b_ub, bounds=bounds, method="highs")
        if not res.success:
            return None
        rows = [(ing, float(x)) for ing, x in zip(INGREDIENTS, res.x)
                if x > 1e-6]
        rows.sort(key=lambda r: -r[1])
        totals = {k: sum(kg * ing[k] for ing, kg in rows)
                  for k in ("SS", "PG", "FG", "UFL")}
        return {"cost": float(res.fun), "rows": rows, "totals": totals}

    return INGREDIENTS, PALETTE, requirements, solve_ration


@app.cell
def _(mo):
    weight = mo.ui.slider(400, 800, step=10, value=600,
                          label="Peso / Weight (kg)", show_value=True)
    milk = mo.ui.slider(0, 50, step=0.5, value=30,
                        label="Latte / Milk (L/giorno · L/day)", show_value=True)
    fat = mo.ui.slider(2.5, 5.5, step=0.1, value=3.5,
                       label="Grasso / Fat (%)", show_value=True)
    mo.vstack([
        mo.md("## 🐄 La vacca / The cow"),
        weight, milk, fat,
    ])
    return fat, milk, weight


@app.cell
def _(fat, milk, mo, requirements, solve_ration, weight):
    req = requirements(weight.value, milk.value, fat.value)
    solution = solve_ration(req)
    _req_md = mo.md(
        f"""
        ## ⚖️ Fabbisogni / Requirements

        | | |
        |---|---|
        | SSI (sostanza secca / dry matter) | ≤ **{req['SS']:.2f} kg** |
        | PG (proteina / protein) | ≥ **{req['PG']:.2f} kg** |
        | FG (fibra / fibre) | ≥ **{req['FG']:.2f} kg** |
        | UFL (energia / energy) | ≥ **{req['UFL']:.2f} UFL** |
        """
    )
    if solution is None:
        _out = mo.md(
            "### ❌ «IL PROBLEMA E' INSOLUBILE»\n\n"
            "Il problema è insolubile con questi fabbisogni — prova con "
            "meno latte o più peso. / *Infeasible with these requirements "
            "— try less milk or more weight.*"
        )
    else:
        _total_kg = sum(kg for _ing, kg in solution["rows"])
        _lines = "\n".join(
            f"| {ing['code']} — {ing['it']} / {ing['en']} | {kg:.2f} | "
            f"{100 * kg / _total_kg:.1f}% | {kg * ing['price']:.0f} |"
            for ing, kg in solution["rows"]
        )
        _out = mo.md(
            f"""
            ## 🥛 La razione ottimale / The optimal ration

            ### Costo minimo / Minimum cost: **{solution['cost']:,.0f} /giorno · /day**
            ({_total_kg:.2f} kg/giorno · kg/day)

            | Ingrediente / Ingredient | kg/giorno · kg/day | % | Costo / Cost |
            |---|---:|---:|---:|
            {_lines}
            """
        )
    mo.vstack([_req_md, _out])
    return req, solution


@app.cell
def _(INGREDIENTS, PALETTE, mo, req, solution):
    import matplotlib.pyplot as plt

    if solution is None:
        _fig = None
        _display = mo.md("")
    else:
        _rows = solution["rows"]
        _colors = [PALETTE[INGREDIENTS.index(ing) % len(PALETTE)]
                   for ing, _kg in _rows]
        _fig, _axes = plt.subplots(1, 2, figsize=(10, 4.2))
        _axes[0].pie(
            [kg for _ing, kg in _rows],
            labels=[f"{ing['code']} {kg:.1f}kg" for ing, kg in _rows],
            colors=_colors, startangle=90, counterclock=False,
            wedgeprops={"width": 0.45, "edgecolor": "white"},
            textprops={"fontsize": 8},
        )
        _axes[0].set_title("Composizione della razione\nRation composition")
        _keys = ["SS", "PG", "FG", "UFL"]
        _supplied = [solution["totals"][k] for k in _keys]
        _bounds = [req[k] for k in _keys]
        _x = range(len(_keys))
        _axes[1].bar([i - 0.2 for i in _x], _bounds, width=0.4,
                     label="Vincolo / Bound", color="#d8cdb4")
        _axes[1].bar([i + 0.2 for i in _x], _supplied, width=0.4,
                     label="Fornito / Supplied", color="#4a7c2f")
        _axes[1].set_xticks(list(_x), _keys)
        _axes[1].set_title("Fabbisogni vs fornito\nRequirements vs supplied")
        _axes[1].legend(fontsize=8)
        _axes[1].grid(axis="y", alpha=0.3)
        _fig.tight_layout()
        _display = _fig
    _display
    return


@app.cell
def _(mo):
    mo.md(
        r"""
        ---
        🇮🇹 *Codice originale © Claudio Caggioni (1986), conservato in
        `legacy/`. App marimo realizzata con l'aiuto di Muse,
        l'assistente AI di Marco. Strumento dimostrativo: verificare
        sempre le razioni con un nutrizionista.*

        🇬🇧 *Original code © Claudio Caggioni (1986), preserved in
        `legacy/`. marimo app built with the help of Muse, Marco's AI
        assistant. Demonstration tool: always check rations with a
        nutritionist.*
        """
    )
    return


if __name__ == "__main__":
    app.run()
