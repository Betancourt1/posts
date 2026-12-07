---
title: "Día 26 · Water — Conflictos por el agua en México"
date: 2026-11-26
tags: ["30daymapchallenge", "cartografia"]
summary: "Cartografía nacional de tensiones y disputas socioambientales alrededor del agua."
image: "/uploads/30daymapchallenge/day26-agua.webp"
image_alt: "Día 26 · Water — Conflictos por el agua en México"
order: 26
piece_type: "note"
slug: "dia-26"
---

![Conflictos por el agua en México](/uploads/30daymapchallenge/day26-agua.webp)

**Fecha:** 26 de noviembre de 2026 (`2026-11-26`).  
**Tema oficial del calendario:** `Water` — [2026 theme calendar](https://30daymapchallenge.com/2026/).  
**Salida final:** `output/day26-mexico-water-conflicts.png`

## Sobre este mapa
Recuerdo que, cuando era niño, en la escuela nos pusieron un video narrado a primera persona en la que un hombre nos contaba cómo era su vida en un futuro sin agua: los pozos de agua estaban protegidos por militares, todos iban rapados, había un racionamiento del agua para todos, etc. Luego de ese video, se nos pidió que llenáramos un cuestionario en el que una de las preguntas era "¿Qué te hizo sentir el video?", a lo que respondí con una palabra: miedo. 

Por supuesto que en el día dedicado al agua iba a intentar retratar, de alguna forma, cómo este futuro que me daba miedo de niño se había vuelto real. Hoy hay gente dando su vida para proteger el agua y hay organizaciones ejerciendo todo el poder del que son capaz para lograr acapararla. 

## Notas y metodología

Encontrar los datos no fue difícil, basta googlear un poco para llegar a un [dataset](https://ocsa.ibero.mx/) respetable sobre conflictos socio ambientales. Aunado a eso, quería saber si esos conflictos de alguna forma se debían a la escasez de agua en cada zona, para eso usé un dataset de CONAGUA sobre acuíferos en el país.

### Concepto y hallazgo principal

Con estos datos, es trivial construir un mapa nacional de las **138 ubicaciones geolocalizadas de extractivismo hídrico** (137 proyectos únicos) documentadas en México por el **Observatorio de Conflictos Socioambientales (OCSA, Universidad Iberoamericana)**, reclasificadas por **tipo de conflicto / disputa** a partir de las afectaciones y demandas documentadas en cada ficha de proyecto, y cruzadas con los **653 acuíferos oficiales de CONAGUA** (Disponibilidad Media Anual, DOF noviembre 2023).

Hay una conclusión interesante e importante sobre estos datos:

- **59% de los conflictos (82 de 138)** ocurren sobre **acuíferos en déficit** (`DMA < 0`), pese a que esos 286 acuíferos cubren el 40.7% del territorio. Predominan el **despojo por trasvase (71% en déficit)**, la **sobreexplotación y acaparamiento (65%)** y la **contaminación y aguas residuales (62%)**.
- En contraste, **64% de los conflictos por desplazamiento y alteración de ríos (18 de 28)** se ubican sobre **acuíferos con disponibilidad positiva** en las sierras húmedas del sur, Golfo y Pacífico (Oaxaca, Veracruz, Guerrero, Chiapas, Sinaloa), donde la disputa es por territorio y ríos vivos.

### Distribución por tipo de conflicto
Podría resumir gran parte de los resultados en esta tabla:

| Tipo de conflicto | Ubicaciones | En acuífero en déficit | % en déficit |
|---|---:|---:|---:|
| Sobreexplotación y acaparamiento *(extracción industrial, pozos, golf y presas locales)* | 65 | 42 | 64.6% |
| Desplazamiento y alteración de ríos *(hidroeléctricas, inundación y desvío de cauces)* | 28 | 10 | 35.7% |
| Despojo por trasvase *(acueductos que llevan agua a otra cuenca o ciudad)* | 24 | 17 | 70.8% |
| Contaminación y aguas residuales *(descargas tóxicas, aguas negras, drenaje y salmuera)* | 21 | 13 | 61.9% |
| **Total** | **138** | **82** | **59.4%** |



## Reproducción y código

Si descargas el código del repo, estos comandos deberían de reconstruirte el mapa. 

```sh
uv run python day26/build_dataset.py
uv run python day26/map.py
```
