---
title: "Día 19 · Smell — El olor del agua"
slug: "dia-19"
date: 2026-11-19
draft: false
order: 19
piece_type: note
summary: "Mapa de reportes y focos de mal olor asociados al agua."
image: "/uploads/30daymapchallenge/day19-olor-agua.webp"
tags:
  - 30daymapchallenge
  - cartografia
---

![El olor del agua](/uploads/30daymapchallenge/day19-olor-agua.webp)

## Notas y metodología

El `PNG` y el `script` conservan los bytes del ZIP original. El PNG ya se puede abrir en la Mac.

El script original se escribió en Windows y no se volvió a ejecutar. Para regenerar sin sobrescribir el PNG, trabaja en una copia y ajusta:

- El input al GeoJSON ya presente en `day03/day03/otra-data/defensadelagua-reportes.geojson` (ruta desde la raíz del repo).
- Las fuentes Arial y Georgia a sus archivos en la Mac. El original busca en `C:/Windows/Fonts/`.
- La salida a un nombre distinto para conservar la imagen original.

El script usa Pillow e Internet para descargar teselas del mapa base de Esri. Verifica también la licencia y privacidad de los datos antes de compartirlos.

## Reproducción y código

```sh
python3 day19/mapa.py
```
