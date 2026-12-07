---
title: "Día 01 · Points — Bibliotecas públicas de México"
date: 2026-11-01
tags: ["30daymapchallenge", "cartografia"]
summary: "Un punto por biblioteca registrada en la RNBP, sin contorno territorial ni mapa base."
image: "/uploads/30daymapchallenge/day01-bibliotecas.webp"
image_alt: "Día 01 · Points — Bibliotecas públicas de México"
order: 1
piece_type: "note"
slug: "dia-01"
---

![Bibliotecas públicas de México](/uploads/30daymapchallenge/day01-bibliotecas.webp)

**Fecha del reto:** 2026-11-01.  
**Diseño elegido:** 05, sin contorno territorial.  
**Título:** Bibliotecas públicas registradas en México.

## Notas y metodología


## Código

`map.py` conserva únicamente el diseño elegido. Genera HTML/SVG autocontenido,
sin dependencias externas, red, capa base ni variantes.

- Un punto de tamaño uniforme por registro cartografiable.
- Coordenadas coincidentes intactas; no se agregan ni desplazan.
- Fondo gris muy claro (`oklch(0.98 0 0)`) y puntos oscuros, sin límites,
  retícula ni ampliaciones.
- Tipografía monoespaciada del sistema en todo el mapa, sin fuentes remotas.
- Título, leyenda, fuente, fechas y recuentos. Se eliminó el último renglón de
  advertencia visual por decisión del usuario; las limitaciones siguen vigentes
  y se documentan abajo.
- Lambert cónica conforme esférica: paralelos 17.5°/29.5°, origen 24° N / 102° O.
  Encuadre: −119.5 a −85.5 de longitud, 13.7 a 33.8 de latitud.

No se conservan HTML generados en el proyecto. Al ejecutarlo explícitamente,
el código escribe `output/day01-bibliotecas.html`.

Imagen guardada por solicitud del usuario: `bibliotecas.png`,
2480 × 1675 px. Exportada con Chrome a escala 2× y recortada al mapa, sin marco
ni sombra exterior. El HTML intermedio no se conserva.

## Uso

```sh
uv run --locked python day01/build_dataset.py

uv run --locked python day01/map.py

uv run --locked python day01/map.py --check

uv run --locked python day01/prepare_data.py --download --source libraries

uv run --locked python -m unittest discover -s tests -v
```

Los paths por defecto son relativos a `day01`. El renderer verifica los hashes
de los cuatro archivos de datos, el recuento y la identidad/geometría de los
puntos antes de escribir. Un error no reemplaza una exportación anterior válida.
La preparación y el significado de los campos están en `DATASET.md`.

## Fuente y límites

Fuente: Secretaría de Cultura, Sistema de Información Cultural / Red Nacional
de Bibliotecas Públicas (SIC/RNBP).

- [Página de descarga](https://sic.cultura.gob.mx/datos.php?table=rnbp).
- [CSV original](https://sic.cultura.gob.mx/opendata/d/0_rnbp_directorio.csv).


## Reproducción y código

```sh
uv run --locked python day01/build_dataset.py
uv run --locked python day01/map.py
```
