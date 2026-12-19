# `ration.json` — schema / *schema*

Un unico documento JSON fluisce tra i notebook 0–4. / *One JSON document flows through notebooks 0–4.*
È visibile e modificabile nel file browser di JupyterLite. / *It is visible and editable in the JupyterLite file browser.*

| Sezione / Section | Scritta da / Written by | Contenuto / Contents |
|---|---|---|
| `schema_version` | — | `"1.0"` |
| `meta` | — | `id`, titoli IT/EN, fonte / *source* (`NVIT30.ORA`) |
| `cow` | notebook 1 | `weight_kg`, `milk_l_per_day`, `fat_pct` |
| `requirements` | notebook 1 | `dry_matter_max_kg`, `crude_protein_min_kg`, `crude_fibre_min_kg`, `energy_min_ufl`, `mcal`, `formula_source` |
| `ingredients[]` | default / utente | `id` stabile, `name_it`, `name_en`, `price_per_kg`, `coefficients{SS,PG,FG,UFL}` (per kg tal quale / *as-fed*), `min_kg_per_day`, `max_kg_per_day` (`null` = nessun limite / *no cap*) |
| `constraints[]` | notebook 1 (limiti) | `id`, `nutrient`, `name_it`, `name_en`, `sense` (`<=`/`>=`), `bound`, `unit` |
| `solution` | notebook 2 | `total_cost_per_day`, `mix_kg_per_day{id: kg}`, `nutrient_totals`, costi simplesso/HiGHS |
| `sensitivity` | notebook 3 | `binding_constraints[]`, `shadow_prices_per_unit{}`, `entry_threshold_prices_per_kg{}`, `stability_price_multiplier_ranges{}` |

## Verso un database / *Towards a database*

Id stabili e unità nei nomi dei campi rendono la mappatura diretta:
`ration(id, schema_version, cow_weight_kg, …)`,
`ingredient(ration_id, id, name_it, name_en, price_per_kg, min_kg_per_day, max_kg_per_day)`,
`coefficient(ration_id, ingredient_id, nutrient, value)`,
`constraint(ration_id, id, nutrient, sense, bound, unit)`,
`solution_mix(ration_id, ingredient_id, kg_per_day)`.
Le mappe `mix_kg_per_day` e `shadow_prices_per_unit` diventano righe (chiave = id), non colonne.

*Stable ids and units in field names make the mapping direct (tables above); the
`mix_kg_per_day` / `shadow_prices_per_unit` maps become rows keyed by id, not columns.*
