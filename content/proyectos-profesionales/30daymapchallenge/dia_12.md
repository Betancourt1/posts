---
title: "Día 12 · Power — Invisibilidad"
slug: "dia-12"
date: 2026-11-12
draft: false
order: 12
piece_type: note
summary: "Qué regiones del mundo desaparecen de los registros globales: comparación por países y hexágonos de 300 km."
image: "/uploads/30daymapchallenge/day12-paises.webp"
tags:
  - 30daymapchallenge
  - cartografia
---

![Invisibilidad · Países](/uploads/30daymapchallenge/day12-paises.webp)

![Invisibilidad · Hexágonos 300 km](/uploads/30daymapchallenge/day12-hex300km.webp)

## Notas y metodología

**Official challenge date:** November 12, 2026 (`2026-11-12`).  
**Official theme:** Power — [2026 theme calendar](https://30daymapchallenge.com/2026/).  
**Approved concept:** Out of sight — global area density of military, prison, diplomatic, and gated-residential land across four spatial granularities.

## Place and framing

Global inhabited continents (Natural Earth 1:110m Admin 0 Countries, excluding Antarctica), projected in **Equal Earth (`EPSG:8857`)** for accurate equal-area aggregation.

## Intended appearance and output

Dark cartographic heatmap comparing **four global spatial granularities** of "out-of-sight" land (OSM `landuse=military`, `amenity=prison`, `diplomatic=*`/`amenity=embassy`, and `residential=gated`):
1. **Countries** (Natural Earth Admin 0, `% of country area out of sight`)
2. **Coarse Global Hexbin (600 km spacing)**
3. **Medium Global Hexbin (300 km spacing)**
4. **Fine Global Hexbin (120 km spacing)**

Target outputs under `output/`:
- `output/day12-world-invisibility-granularities.png` (4-panel granularity comparison)
- `output/day12-world-invisibility-hex300km.png` (standalone 300 km hexbin plate)
- `output/day12-world-invisibility-countries.png` (standalone country choropleth plate)

## Sources, acquisition and attribution

### `countries` — Natural Earth Country polygons, 1:110 million

- Source page: <https://www.naturalearthdata.com/downloads/>
- Explicit acquisition URL: <https://naturalearth.s3.amazonaws.com/110m_cultural/ne_110m_admin_0_countries.zip>
- Raw file: `data/raw/ne_110m_admin_0_countries.zip` (zip; required).
- Attribution: Made with Natural Earth; public-domain data.

### `global_military` — QLever OSM Planet global military landuse polygons

- Source page: <https://qlever.cs.uni-freiburg.de/osm-planet>
- Raw file: `data/raw/global_military.csv` (csv; required).
- Attribution: © OpenStreetMap contributors (ODbL, <https://opendatacommons.org/licenses/odbl/>); queried via QLever OSM Planet.

### `global_prisons` — QLever OSM Planet global prison polygons

- Source page: <https://qlever.cs.uni-freiburg.de/osm-planet>
- Raw file: `data/raw/global_prisons.csv` (csv; required).


## Reproducción y código

```sh
uv run --locked python day12/map.py
```
