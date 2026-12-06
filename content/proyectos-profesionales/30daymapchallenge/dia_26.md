---
title: "Día 26 · Water — Conflictos por el agua en México"
slug: "dia-26"
date: 2026-11-26
draft: false
order: 26
piece_type: note
summary: "Cartografía nacional de tensiones y disputas socioambientales alrededor del agua."
image: "/uploads/30daymapchallenge/day26-agua.webp"
tags:
  - 30daymapchallenge
  - cartografia
---

![Conflictos por el agua en México](/uploads/30daymapchallenge/day26-agua.webp)

## Notas y metodología

**Fecha:** 26 de noviembre de 2026 (`2026-11-26`).  
**Tema oficial del calendario:** `Water` — [2026 theme calendar](https://30daymapchallenge.com/2026/).  
**Salida final:** `output/day26-mexico-water-conflicts.png`

## Concepto y hallazgo principal

Mapa nacional de las **138 ubicaciones geolocalizadas de extractivismo hídrico** (137 proyectos únicos) documentadas en México por el **Observatorio de Conflictos Socioambientales (OCSA, Universidad Iberoamericana)**, reclasificadas por **tipo de conflicto / disputa** a partir de las afectaciones y demandas documentadas en cada ficha de proyecto (`/api/project/{id}/`), y cruzadas espacialmente con los **653 acuíferos oficiales de CONAGUA** (Disponibilidad Media Anual, DOF noviembre 2023).

El cruce muestra dos geografías diferenciadas del conflicto hídrico:

- **59% de los conflictos (82 de 138)** ocurren sobre **acuíferos en déficit** (`DMA < 0`), pese a que esos 286 acuíferos cubren el 40.7% del territorio. Predominan el **despojo por trasvase (71% en déficit)**, la **sobreexplotación y acaparamiento (65%)** y la **contaminación y aguas residuales (62%)**.
- En contraste, **64% de los conflictos por desplazamiento y alteración de ríos (18 de 28)** se ubican sobre **acuíferos con disponibilidad positiva** en las sierras húmedas del sur, Golfo y Pacífico (Oaxaca, Veracruz, Guerrero, Chiapas, Sinaloa), donde la disputa es por territorio y ríos vivos.

### Distribución por tipo de conflicto

| Tipo de conflicto | Ubicaciones | En acuífero en déficit | % en déficit |
|---|---:|---:|---:|
| Sobreexplotación y acaparamiento *(extracción industrial, pozos, golf y presas locales)* | 65 | 42 | 64.6% |
| Desplazamiento y alteración de ríos *(hidroeléctricas, inundación y desvío de cauces)* | 28 | 10 | 35.7% |
| Despojo por trasvase *(acueductos que llevan agua a otra cuenca o ciudad)* | 24 | 17 | 70.8% |
| Contaminación y aguas residuales *(descargas tóxicas, aguas negras, drenaje y salmuera)* | 21 | 13 | 61.9% |
| **Total** | **138** | **82** | **59.4%** |



## Reproducción y código

```sh
uv run python day26/build_dataset.py
uv run python day26/map.py
```
