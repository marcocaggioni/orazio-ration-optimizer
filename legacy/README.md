# Legacy sources — provenance

These files are **Claudio Caggioni's** original QBasic work,
preserved verbatim. He emailed them to his son Marco on
17 December 2026 as a Google Drive folder named `qb45i`, noting
that `orazio3.bas` is the best source, `oraqb1.exe` a working
executable, and the `.ora` files saved problems, with a Visual
Basic folder to follow.

- `orazio3.bas` — the main program, version 15.05.86, written for
  the Associazione Italiana Allevatori: least-cost ration
  formulation by two-phase simplex, requirement calculator, feed
  energy estimation. 683 lines.
- `ORAZIO4.BAS` — a closely related version.
- `oraqb1.bas` — the QuickBASIC 4.5-era version (compiled as
  `ORAQB1.EXE` in the original folder).
- `examples/` — saved problems:
  - `NVIT30.ORA` — a dairy ration (the web app's preloaded example).
  - `TORI20.ORA` — sire (bull) dose selection, 20 bulls, genetic
    index floors: the same LP engine reused.
  - `ORAVB1.ORA`, `oravb.ora` — larger sire-selection problems from
    the Visual Basic era.

## The `.ora` file format (decoded)

Plain text, one value per line, written by menu 14
("MEMORIZZA LA RAZIONE", lines 10000–10150) and read back by
menu 15 (lines 11000–11270):

1. `TOT = (N+1)(M+1) − 1` numbers: the array `F`.
   - First `N·M`: technical coefficients, **column-major by
     constraint** — the first N values are constraint 1's
     coefficients for ingredients 1..N, and so on.
   - Next `M`: constraint bounds (the first L are `<`, then G `>`).
   - Last `N`: ingredient prices.
2. `N + M` names: ingredient names, then constraint names.
   Constraint names carry their sense as a prefix (`-SS` for a
   `<` row, `+UFL` for a `>` row).
3. Five integers: `N, M, L, E, G` (ingredients, constraints,
   `<` count, equality count — always 0 in practice — and
   `>` count).

Older files pad the end with DOS EOF bytes (0x1A).

### NVIT30.ORA decoded

9 ingredients (SM, PG, MA, OR, SO, GI, PB, M21, CO), 11 constraints
(7 `<`, 4 `>`): dry matter ≤ 20.3 kg; caps SM ≤ 25, PG ≤ 2.2,
CO ≤ 3, MA ≤ 4.5, PB ≤ 2, GI ≤ 1.5 kg; crude protein ≥ 3.1 kg;
crude fibre ≥ 3.45 kg; energy ≥ 18.7 UFL; M21 ≥ 0. Prices
70–465 (presumably lire/kg). The bounds match the requirement
formulas for a 600 kg cow giving 30 L at 3.5% fat — hence "30"
in the file name.

Ingredient abbreviations are Claudio's; expansions used in the web
UI (SM = silomais/corn silage, MA = mais/corn, OR = orzo/barley,
SO = soia/soybean meal, GI = girasole/sunflower meal,
PB = polpe di bietola/beet pulp, CO = cotone/cottonseed) are
best-effort interpretations. PG (high fibre, capped at 2.2 kg) is
guessed as paglia/straw and M21 as a supplement; both are marked
with "(?)" in the UI.

© Claudio Caggioni. Reproduced here with his family's permission
as a historical record; please ask before reusing the legacy code.
