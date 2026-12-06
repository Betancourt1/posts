---
title: "Día 18 · NULL — Vacíos de salidas Tor"
slug: "dia-18"
date: 2026-11-18
draft: false
order: 18
piece_type: note
summary: "Dónde no existen nodos de salida de la red Tor y contraste entre infraestructura visible y servicios .onion."
image: "/uploads/30daymapchallenge/day18-tor-voids.webp"
tags:
  - 30daymapchallenge
  - cartografia
---

![Vacíos de salidas Tor](/uploads/30daymapchallenge/day18-tor-voids.webp)

![Tor · Infraestructura visible vs .onion](/uploads/30daymapchallenge/day18-tor-visible-vs-null.webp)

## Notas y metodología

**Official challenge date:** November 18, 2026 (`2026-11-18`).  
**Official theme:** NULL — [2026 theme calendar](https://30daymapchallenge.com/2026/).  
**Approved concept:** Buenos Aires buildings: missing levels are not zero.

> **Starter only.** No geometry processing, scientific raster processing or rendering
> is done by this kit. `prepare_data.py` lists/caches inputs; `map.py --check` checks
> raw-input structure only. `render(raw_dir, output_dir)` deliberately raises
> `NotImplementedError`. A valid cache is not a completed map or proof of human
> requirements. No final output is included or implied.

## Place and framing

Palermo, Buenos Aires, bbox −34.595,−58.433,−34.582,−58.416. Use a local metric projection suitable for Buenos Aires, e.g. UTM zone 21S for this bounded study.

## Intended appearance and output

Building polygons on cream with teal for valid recorded `building:levels`, pale grey hatching for absent/empty values and a separate rust outline for malformed values. Legend explicitly says “tag missing ≠ zero levels”; a literal numeric zero, if present, remains separately flagged for review. Show counts and proportions for each status, not a height gradient. Aim for `output/day18-buenos-aires-null.png`.

All output paths above are **targets**, not existing exports. Choose a real
rendering approach during implementation; these entry points use only the Python
standard library and add no mapping dependencies.

## Sources, acquisition and attribution

### `osm` — Palermo building footprints and tags

- Source page: <https://www.openstreetmap.org/copyright>
- Explicit acquisition URL: <https://overpass-api.de/api/interpreter>.
- Raw file: `data/raw/osm.json` (overpass; required).
- Attribution: © OpenStreetMap contributors (ODbL).
- Acquisition/limits: POST the bounded query; bbox south,west,north,east = -34.595,-58.433,-34.582,-58.416. Retain query and retrieval date. Raw elements are not GeoJSON: convert geometry and assemble relation topology during map implementation; absence of mapped features is not evidence of absence.

Bounded Overpass query (bbox order is south, west, north, east):

```overpass


## Reproducción y código

```sh
uv run --locked python day18/map.py
```
