---
title: "Día 24 · Network — Motivos urbanos"
slug: "dia-24"
date: 2026-11-24
draft: false
order: 24
piece_type: note
summary: "Firmas topológicas (graphlets) de la red vial en Mérida, Cancún, Puebla, Oaxaca, Zacatecas y Guanajuato."
image: "/uploads/30daymapchallenge/day24-merida.webp"
tags:
  - 30daymapchallenge
  - cartografia
---

![Motivos urbanos · Mérida](/uploads/30daymapchallenge/day24-merida.webp)

![Motivos urbanos · Cancún](/uploads/30daymapchallenge/day24-cancun.webp)

![Motivos urbanos · Puebla](/uploads/30daymapchallenge/day24-puebla.webp)

![Motivos urbanos · Oaxaca](/uploads/30daymapchallenge/day24-oaxaca.webp)

![Motivos urbanos · Zacatecas](/uploads/30daymapchallenge/day24-zacatecas.webp)

![Motivos urbanos · Guanajuato](/uploads/30daymapchallenge/day24-guanajuato.webp)

## Notas y metodología

**Fecha:** 24 de noviembre de 2026 (`2026-11-24`).  
**Tema oficial del calendario:** `Network` — [2026 theme calendar](https://30daymapchallenge.com/2026/).  
**Salida final:** `output/day24-mexico-urban-motifs.png`

## Concepto y hallazgos matemáticos

En lugar de dibujar una red vial sin estructura, este mapa compara la **huella topológica exacta** de **6 ciudades mexicanas completas** mediante el censo de todos los **subgrafos inducidos conexos de 3 y 4 nodos (*graphlets*)** sobre la componente conexa mayor de su red vial (`network_type="drive"` simplificada a intersecciones topológicas y construida con `city2graph.segments_to_graph` en `EPSG:6372`):

- **3 nodos (2 *graphlets*):** $P_3$ (camino abierto) y $K_3$ (triángulo).
- **4 nodos (6 *graphlets*):** $P_4$ (camino), $K_{1,3}$ (estrella / *claw*), $C_4$ (ciclo de 4 / cuadra), `paw` ($K_3 + e$), `diamond` ($K_4 - e$) y $K_4$ (clique de 4).

### Resumen cuantitativo exacto (399,272 *graphlets* de 3 nodos y 980,013 de 4 nodos)

| Ciudad | Nodos (LCC) | Aristas | $K_3$ | $C_4$ | `paw` | `diamond` | $K_4$ | Razón $C_4/\text{paw}$ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| **Mérida** | 38,091 | 58,550 | 1,315 (0.99%) | 10,907 (3.21%) | 5,081 (1.50%) | 55 (0.016%) | **1** | **2.15** |
| **Cancún** | 24,021 | 34,454 | 711 (0.96%) | 5,341 (2.94%) | 2,516 (1.39%) | 45 (0.025%) | 0 | **2.12** |
| **Puebla** | 41,828 | 58,115 | 1,464 (1.20%) | 6,913 (2.31%) | 5,744 (1.92%) | 69 (0.023%) | 0 | **1.20** |
| **Oaxaca de Juárez** | 9,176 | 12,675 | 274 (1.05%) | 1,255 (2.00%) | 1,070 (1.71%) | 6 (0.010%) | 0 | **1.17** |
| **Zacatecas** | 8,193 | 11,977 | 510 (2.04%) | 1,513 (2.57%) | 1,902 (3.24%) | 26 (0.044%) | 0 | **0.80** |
| **Guanajuato** | 8,196 | 10,378 | 461 (2.45%) | 648 (1.68%) | 1,608 (4.17%) | 17 (0.044%) | 0 | **0.40** |

### Principales hallazgos


## Reproducción y código

```sh
uv run python day24/build_graphs.py
uv run python day24/compute_motifs.py
uv run python day24/map.py
```
