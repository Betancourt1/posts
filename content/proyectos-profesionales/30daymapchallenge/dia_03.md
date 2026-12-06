---
title: "Día 03 · Polygons — Expansión urbana"
slug: "dia-03"
date: 2026-11-03
draft: false
order: 3
piece_type: note
summary: "Comparación de la mancha urbana en Chihuahua, Ciudad de México, Guadalajara y Torreón."
image: "/uploads/30daymapchallenge/day03-chihuahua.webp"
tags:
  - 30daymapchallenge
  - cartografia
---

![Expansión urbana · Chihuahua](/uploads/30daymapchallenge/day03-chihuahua.webp)

![Expansión urbana · CDMX](/uploads/30daymapchallenge/day03-cdmx.webp)

![Expansión urbana · Guadalajara](/uploads/30daymapchallenge/day03-gdl.webp)

![Expansión urbana · Torreón](/uploads/30daymapchallenge/day03-torreon.webp)

## Notas y metodología

**Fecha del reto:** 2026-11-03.  
**Tema oficial:** Polygons — [2026 theme calendar](https://30daymapchallenge.com/2026/).  
**Concepto:** Expansión histórica de la mancha urbana por periodo en ciudades mexicanas (**Torreón**, **Ciudad de México**, **Guadalajara** y **Chihuahua**).

## Concepto y diseño cartográfico

Cada mapa representa exclusivamente mediante **polígonos coloreados por periodo en el tiempo** el crecimiento acumulado de la huella urbana sobre la delimitación territorial municipal oficial del INEGI, eliminando paneles laterales de texto para ceder todo el protagonismo al lienzo cartográfico y a una barra cronológica inferior por época:

1. **Torreón (1880–2019):** 13 periodos históricos (17,277 polígonos oficiales del IMPLAN Torreón), desde el núcleo ferroviario fundacional (`1880–1900`, `1901–1908`) hasta la expansión periférica reciente (`2010–2019`).
2. **Ciudad de México / Valle de México (1975–2020):** 10 periodos quinquenales (`≤ 1975` a `2016–2020`) construidos a partir de la integración de **DLR World Settlement Footprint Evolution** (1985–2015) y **Comisión Europea JRC GHSL R2023A** (`GHS-BUILT-S` y `GHS-POP`, 1975–2020) sobre los límites de alcaldías y municipios conurbados del INEGI.
3. **Guadalajara / AMG (1975–2020):** 10 periodos quinquenales (`≤ 1975` a `2016–2020`) que muestran la transición desde el núcleo consolidado al interior del Periférico hasta los desarrollos metropolitanos de Zapopan, Tlaquepaque, Tonalá, Tlajomulco y El Salto.
4. **Chihuahua (1722–2005):** 11 cortes históricos oficiales del IMPLAN Chihuahua desde la fundación virreinal (`1722`) hasta el auge industrial y maquilador (`2005`).

## Uso

```sh
uv run --locked python day03/prepare_data.py --download

uv run --locked python day03/build_dataset.py --download

uv run --locked python day03/map.py --check

uv run --locked python day03/map.py
```

## Salidas generadas (`day03/output/`)

- `day03-torreon.svg` / `day03-torreon.png`
- `day03-cdmx.svg` / `day03-cdmx.png`
- `day03-gdl.svg` / `day03-gdl.png`
- `day03-chihuahua.svg` / `day03-chihuahua.png`
- `day03-expansion-urbana.html` (visor comparativo con las cuatro metrópolis)

## Fuentes y procedencia



## Reproducción y código

```sh
uv run --locked python day03/build_dataset.py
uv run --locked python day03/map.py
```
