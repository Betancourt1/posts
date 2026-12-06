---
title: "Día 09 · Urban–rural — Campo, ciudad y agua"
slug: "dia-09"
date: 2026-11-09
draft: false
order: 9
piece_type: note
summary: "El gradiente territorial entre ruralidad, asentamiento urbano y cuerpos de agua en México."
image: "/uploads/30daymapchallenge/day09-campo-ciudad-agua.webp"
tags:
  - 30daymapchallenge
  - cartografia
---

![Campo, ciudad y agua](/uploads/30daymapchallenge/day09-campo-ciudad-agua.webp)

## Notas y metodología

**#30DayMapChallenge · 09 Urban/Rural · México**

Mapa bivariado de ruralidad demográfica y vulnerabilidad municipal de asentamientos humanos a inundaciones. Fuentes reales descargadas y cruzadas el **9 de noviembre de 2026 (hora de Ciudad de México)**. El proyecto incluye datos, código, resultados PNG/SVG y auditoría; no contiene datos sintéticos.

## Resultado

El cruce por clave geoestadística cubre los **2,469 municipios/demarcaciones de 2020**, sin duplicados, sin claves faltantes y sin imputaciones de vulnerabilidad. El total censal reconciliado es de **126,014,024 personas**.

| Población en localidades menores de 2,500 habitantes | Municipios del grupo | Con vulnerabilidad alta/muy alta | Proporción |
|---|---:|---:|---:|
| Menos del 25 % | 623 | 175 | 28.1 % |
| Del 25 al 75 %, incluidos ambos límites | 891 | 240 | 26.9 % |
| Más del 75 % | 955 | 433 | 45.3 % |

La diferencia entre los grupos extremos es **17.25 puntos porcentuales**. Es una asociación descriptiva, sin ajuste por geografía, exposición o condiciones socioeconómicas. El grupo intermedio está por debajo del primero: no debe describirse como un aumento estrictamente monotónico. Spearman entre el porcentaje demográfico y el índice continuo de vulnerabilidad publicado: **0.1941**, asociación positiva débil. No se realizan pruebas causales ni se interpretan p-valores como evidencia nacional independiente de la estructura espacial.

Los 848 municipios en clases alta o muy alta no equivalen a 848 comunidades ni a un conteo de habitantes afectados. Tampoco se comparan pérdidas absolutas ni monetarias. Un municipio pequeño y uno grande pesan igual en las barras.

**La lámina final no lleva panel analítico.** Se omitieron las barras comparativas, la cobertura y los demás datos sidebar para dejar solo mapa, leyenda y atribución; las cifras anteriores viven en `data/processed/auditoria_inundaciones.json` y `outputs/comparacion_ruralidad.csv`, no en la imagen.

## Ejecutar

Vía verificada: el entorno `uv` de la raíz del repositorio ya incluye las dependencias (`geopandas`, `matplotlib`, `scipy`, `pyarrow`, `requests`). Desde la raíz:

```bash
uv run --locked python day09/campo_ciudad_agua/run.py
```



## Reproducción y código

```sh
python3 day09/campo_ciudad_agua/run.py
```
