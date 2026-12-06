---
title: "Día 20 · Hexagons — Restricciones en anuncios de renta"
slug: "dia-20"
date: 2026-11-20
draft: false
order: 20
piece_type: note
summary: "Índice hexagonal de cláusulas restrictivas (mascotas, barreras legales, home office) en vivienda en renta."
image: "/uploads/30daymapchallenge/day20-indice.webp"
tags:
  - 30daymapchallenge
  - cartografia
---

![Restricciones · Índice general](/uploads/30daymapchallenge/day20-indice.webp)

![Restricciones · No mascotas](/uploads/30daymapchallenge/day20-no-mascotas.webp)

![Restricciones · Barreras legales](/uploads/30daymapchallenge/day20-barreras-legales.webp)

![Restricciones · Home office](/uploads/30daymapchallenge/day20-home-office.webp)

## Notas y metodología

**Official challenge date:** November 20, 2026 (`2026-11-20`).  
**Official theme:** Hexagons — [2026 theme calendar](https://30daymapchallenge.com/2026/).  
**Approved concept:** New York’s mapped drinking fountains.

> **Starter only.** No geometry processing, scientific raster processing or rendering
> is done by this kit. `prepare_data.py` lists/caches inputs; `map.py --check` checks
> raw-input structure only. `render(raw_dir, output_dir)` deliberately raises
> `NotImplementedError`. A valid cache is not a completed map or proof of human
> requirements. No final output is included or implied.

## Place and framing

Lower Manhattan, bbox 40.70,-74.02,40.735,-73.975. Construct a local Lambert azimuthal equal-area grid centred at 40.72°N, 74.00°W, not a longitude/latitude degree grid.

## Intended appearance and output

Cream-to-dark-teal hexagons showing counts of OSM-mapped drinking-water features, with fine white cell edges. Use regular cells 500 m across flats (about 0.217 km² before any display clipping). Legend shows integer count ranges, zero mapped features and outside-query/unknown coverage distinctly. Keep map title and cell-size statement prominent; avoid labeling individual fountains by popularity. Aim for `output/day20-nyc-hexagons.png`.

All output paths above are **targets**, not existing exports. Choose a real
rendering approach during implementation; these entry points use only the Python
standard library and add no mapping dependencies.

## Sources, acquisition and attribution

### `osm` — Lower Manhattan mapped drinking water

- Source page: <https://www.openstreetmap.org/copyright>
- Explicit acquisition URL: <https://overpass-api.de/api/interpreter>.
- Raw file: `data/raw/osm.json` (overpass; required).
- Attribution: © OpenStreetMap contributors (ODbL).
- Acquisition/limits: POST the bounded query; bbox south,west,north,east = 40.70,-74.02,40.735,-73.975. Retain query and retrieval date. Raw elements are not GeoJSON: convert geometry and assemble relation topology during map implementation; absence of mapped features is not evidence of absence.

Bounded Overpass query (bbox order is south, west, north, east):

```overpass


## Reproducción y código

```sh
uv run --locked python day20/build_dataset.py
uv run --locked python day20/map.py
```
