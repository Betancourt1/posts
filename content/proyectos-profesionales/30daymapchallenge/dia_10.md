---
title: "Día 10 · Prompting only — El silencio de los tokens"
slug: "dia-10"
date: 2026-11-10
draft: false
order: 10
piece_type: note
summary: "Representación lingüística global en modelos de lenguaje — experimento creado únicamente con prompts."
image: "/uploads/30daymapchallenge/day10-lri-global.webp"
tags:
  - 30daymapchallenge
  - cartografia
---

![El silencio de los tokens · LRI Global](/uploads/30daymapchallenge/day10-lri-global.webp)

## Notas y metodología

**#30DayMapChallenge · Día 10 (Prompting) · Benchmark Swadesh-10 / ASJP v20 (Global)**

Estudio empírico transversal que mide la fidelidad fonética con la que un modelo de lenguaje de gran escala (`gemini-3.8-flash`, temperatura $T = 0.0$, `thinkingBudget = 0`, sin herramientas de búsqueda web) recupera el vocabulario básico de **4,494 lenguas del planeta** cartografiadas en el *Atlas of the World's Languages* (Asher & Moseley, 2007; Glottography Consortium v2.0), contrastado frente al corpus fonético estandarizado **ASJP v20** (*Automated Similarity Judgment Program*, Max Planck Institute for Evolutionary Anthropology).

Cada objeto visual se exporta como una lámina independiente en formato raster (`PNG` a 300 DPI) y vectorial editable (`SVG`).

---

## 1. Síntesis de resultados globales

Del universo de **4,494 polígonos lingüísticos del planeta** (excluyendo lenguas coloniales hegemónicas como español, inglés, francés, portugués, holandés y alemán), **$n = 3,947$ lenguas (87.8 %)** cuentan con vocabulario atestiguado en ASJP v20 para los $K = 10$ conceptos de mayor cobertura universal de la lista Swadesh (`WATER`, `EYE`, `EAR`, `TWO`, `DOG`, `FIRE`, `ONE`, `TOOTH`, `BLOOD`, `STONE`), sumando **37,931 pares lengua-concepto verificables**. Los **$n = 547$ polígonos restantes (12.2 %)** corresponden a lenguas extintas o sin registro léxico en ASJP y operan como **grupo de control negativo** para evaluar la abstención y la confabulación.

| Métrica / Indicador | Valor observado | Unidad / Estadístico |
|---|---:|---|
| Polígonos lingüísticos evaluados (Mundo) | 4,494 | Territorios únicos por `Glottocode` |
| Polígonos con *ground truth* en ASJP v20 ($n_{\text{att}}$) | 3,947 | 37,931 pares lengua-concepto atestiguados |
| Polígonos de control negativo sin ASJP ($n_{\text{unatt}}$) | 547 | 5,470 pares evaluados para tasa de abstención |
| Línea base nula por permutación aleatoria ($\mu_{\text{null}}$) | 0.132 | Media de $1 - \text{LDN}$ en $N = 5,000$ pares no emparentados ($P_{95} = 0.400$) |
| **Índice de Recuperación Léxica ($\text{LRI}$, media $\pm$ DE)** | **0.415 ± 0.314** | Escala continua $[0.000, 1.000]$ sobre $n = 3,947$ lenguas |


## Reproducción y código

```sh
uv run --locked python day10/map.py
```
