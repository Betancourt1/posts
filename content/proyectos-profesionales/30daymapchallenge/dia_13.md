---
title: "Día 13 · Interactions — Flujos de residuos"
slug: "dia-13"
date: 2026-11-13
draft: false
order: 13
piece_type: note
summary: "Comercio transfronterizo de residuos globales, metales (HS2620), plásticos (HS3915) y desechos electrónicos (HS8549)."
image: "/uploads/30daymapchallenge/day13-all-waste.webp"
tags:
  - 30daymapchallenge
  - cartografia
---

![Flujos de residuos · Todos](/uploads/30daymapchallenge/day13-all-waste.webp)

![Residuos metálicos (HS2620)](/uploads/30daymapchallenge/day13-hs2620.webp)

![Residuos plásticos (HS3915)](/uploads/30daymapchallenge/day13-hs3915.webp)

![E-waste (HS8549)](/uploads/30daymapchallenge/day13-hs8549.webp)

## Notas y metodología

**Official challenge date:** November 13, 2026 (`2026-11-13`).  
**Official theme:** Interactions — [2026 theme calendar](https://30daymapchallenge.com/2026/).  
**Approved concept:** Global hazardous and recyclable waste import flows across countries (UN Comtrade 2023: HS 3825, HS 8549, HS 2620, HS 3915).

## Place and framing

Global Robinson / Equal Earth world map (`EPSG:54030` / Robinson) showing international origin-to-destination waste corridors.

## Intended appearance and output

Dark editorial cartography with four separate animated flow-map GIFs (one per waste category) plus a high-resolution static summary PNG for each:

1. `output/day13-hs3825-chemical-waste.gif` (+ `.png`) — **HS 3825:** Chemical, clinical & hazardous wastes
2. `output/day13-hs8549-ewaste.gif` (+ `.png`) — **HS 8549:** Electrical & electronic waste (e-waste)
3. `output/day13-hs2620-metal-residues.gif` (+ `.png`) — **HS 2620:** Metal-bearing slag, ash & residues
4. `output/day13-hs3915-plastic-waste.gif` (+ `.png`) — **HS 3915:** Plastic waste, parings & scrap

Each map animates glowing directional particles traveling along great-circle / curved Bezier arcs from **exporting origin countries** toward the **top importing destination countries**, sized by net weight (tonnes) with a top-importers bar/table inset.

## Sources, acquisition and attribution

- **`countries`** — Natural Earth 110m Admin 0 Countries (`data/raw/ne_110m_admin_0_countries.zip`, Public Domain).
- **`comtrade_{3825,8549,2620,3915}_world`** — UN Comtrade 2023 annual import totals (`flowCode=M`, `partnerCode=0`) via the UN Comtrade public preview API (United Nations).
- **Bilateral partner breakdowns** — `data/raw/comtrade_{3825,8549,2620,3915}_bilateral.csv`, fetched by `day13/fetch_bilateral.py` for the top 15 importing countries of each category (respecting the 500-record preview cap and rate limits).

### Limitations

- UN Comtrade records *reported* legal trade flows by net weight (`netWgt`) and trade value (`primaryValue`); illicit dumping and unreported shipments are not captured.


## Reproducción y código

```sh
uv run --locked python day13/map.py
```
