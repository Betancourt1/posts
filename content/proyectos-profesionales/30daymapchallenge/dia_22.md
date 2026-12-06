---
title: "Día 22 · Projections — Equicosto"
slug: "dia-22"
date: 2026-11-22
draft: false
order: 22
piece_type: note
summary: "El mundo deformado no por distancia física sino por el costo de volar desde MEX, LON, EZE, NBO y DEL."
image: "/uploads/30daymapchallenge/day22-mex.webp"
tags:
  - 30daymapchallenge
  - cartografia
---

![Equicosto desde CDMX (MEX)](/uploads/30daymapchallenge/day22-mex.webp)

![Equicosto desde Londres (LON)](/uploads/30daymapchallenge/day22-lon.webp)

![Equicosto desde Buenos Aires (EZE)](/uploads/30daymapchallenge/day22-eze.webp)

![Equicosto desde Nairobi (NBO)](/uploads/30daymapchallenge/day22-nbo.webp)

![Equicosto desde Delhi (DEL)](/uploads/30daymapchallenge/day22-del.webp)

## Notas y metodología

**Official challenge date:** November 22, 2026 (`2026-11-22`).  
**Official theme:** Projections — [2026 theme calendar](https://30daymapchallenge.com/2026/).  
**Approved concept:** One world, three views.

> **Starter only.** No geometry processing, scientific raster processing or rendering
> is done by this kit. `prepare_data.py` lists/caches inputs; `map.py --check` checks
> raw-input structure only. `render(raw_dir, output_dir)` deliberately raises
> `NotImplementedError`. A valid cache is not a completed map or proof of human
> requirements. No final output is included or implied.

## Place and framing

Use the same Natural Earth global land features in three panels: Web Mercator (EPSG:3857), Equal Earth (EPSG:8857) and north-oriented orthographic centred on 45°N, 0°E. The orthographic panel shows only its visible hemisphere.

## Intended appearance and output

Three matched-height panels with identical sage land and cream oceans, thin graticules and shared labels for selected reference places. Panel subtitles name each projection and its purpose/limitation. Mercator must state its ±85.0511° latitude cutoff; Equal Earth is area-preserving; orthographic is globe-like with a hidden hemisphere. Use a shared land/ocean key, not a false statistical legend. Aim for `output/day22-projections.png`.

All output paths above are **targets**, not existing exports. Choose a real
rendering approach during implementation; these entry points use only the Python
standard library and add no mapping dependencies.

## Sources, acquisition and attribution

### `land` — Natural Earth World land, 1:110 million

- Source page: <https://www.naturalearthdata.com/downloads/>
- Explicit acquisition URL: <https://naturalearth.s3.amazonaws.com/110m_physical/ne_110m_land.zip>.
- Raw file: `data/raw/ne_110m_land.zip` (zip; required).
- Attribution: Made with Natural Earth; public-domain data.
- Acquisition/limits: Acquire the official ZIP and retain its companion metadata and shapefile components together when extracting. Record the data version. Generalized cartography is not survey geometry; small local features may be omitted or displaced.


### Provenance and acquisition discipline



## Reproducción y código

```sh
uv run --locked python day22/map.py
```
