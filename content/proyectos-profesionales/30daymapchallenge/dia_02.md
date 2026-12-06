---
title: "Día 02 · Lines — Viajes de MiBici por hora"
slug: "dia-02"
date: 2026-11-02
draft: false
order: 2
piece_type: note
summary: "Flujos horarios del sistema de bicicleta pública de Guadalajara reconstruidos a partir de datos abiertos."
image: "/uploads/30daymapchallenge/day02-mibici-viajes-hd.webp"
tags:
  - 30daymapchallenge
  - cartografia
---

![Viajes de MiBici por hora (animación)](/uploads/30daymapchallenge/day02-mibici-viajes-hd.webp)

## Notas y metodología

Mapa interactivo de Kepler.gl y video de la evolución horaria de los viajes,
construidos a partir de `datos/datos_abiertos_2026_09.csv`.

## Entregables

| Archivo | Descripción |
| --- | --- |
| `mapa_viajes.html` | Mapa interactivo de Kepler.gl (arcos OD + puntos de origen y destino). |
| `video_viajes_por_hora.mp4` | Video 2560×1440, 30 fps, H.264, 33 s, perspectiva 3D y giro continuo de 90 grados. |

### Mapa interactivo

Abre `mapa_viajes.html` en un navegador. Necesita conexión a internet porque
Kepler.gl se carga desde un CDN y el basemap (Carto *dark-matter*) se descarga
en línea.

Controles:

- **Línea de tiempo inferior**: desliza para elegir la hora (00–23).
- **Botón ▶ / ❚❚**: recorre el día automáticamente.
- **Panel de capas** (izquierda): visibilidad, colores y tamaños de las tres capas.
- **Tooltips**: pasa el cursor sobre un arco o un punto para ver estación,
  viajes, hora y distancia.

Colores:

- Cian `#00e5ff`: estaciones de **origen**.
- Magenta `#ff4fa3`: estaciones de **destino**.
- Degradado cian → magenta: **arco origen → destino**.

### Video

`video_viajes_por_hora.mp4` recorre el servicio de 05:00 a 01:00, pasando
por medianoche. Omite las horas 02:00 a 04:00 sin viajes. La cámara gira
90 grados sobre el mapa inclinado, con arcos elevados y transparentes.
La interfaz compacta muestra hora, viajes, leyenda y progreso sin paneles.

## Datos

- Fuente: `datos/datos_abiertos_2026_09.csv` (codificación **cp1252**).
- 490,056 filas originales; 758 duplicados exactos eliminados.
- **489,298 viajes** únicos, **17,395 usuarios**, **468 estaciones**.
- Periodo: 2026-09-01 a 2026-09-30.
- Hora 18:00 es la punta del día con 43,254 viajes.
- Las horas 02:00, 03:00 y 04:00 no tienen viajes registrados.

Para que el mapa sea legible, solo se dibujan flujos origen–destino con
**≥ 4 viajes en esa hora**: 30,252 arcos que cubren el **43.6 %** de los viajes.
Los puntos de origen y destino sí usan todos los viajes.

## Estructura

```
datos/
  datos_abiertos_2026_09.csv     Datos originales
datos_procesados/
  arcos_hora.csv                 Flujos OD agregados por hora (30,252 filas)


## Reproducción y código

```sh
python3 day02/mibici-septiembre/scripts/preparar_datos.py
python3 day02/mibici-septiembre/scripts/generar_video.py
```
