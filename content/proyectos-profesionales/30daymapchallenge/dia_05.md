---
title: "Día 05 · Sight — Estrellas visibles en Guadalajara, Monterrey y CDMX"
slug: "dia-05"
date: 2026-11-05
draft: false
order: 5
piece_type: note
summary: "Contaminación lumínica y visibilidad del cielo nocturno por celda en las tres grandes metrópolis."
image: "/uploads/30daymapchallenge/day05-cdmx.webp"
tags:
  - 30daymapchallenge
  - cartografia
---

![Cielo nocturno · CDMX](/uploads/30daymapchallenge/day05-cdmx.webp)

![Cielo nocturno · Guadalajara](/uploads/30daymapchallenge/day05-gdl.webp)

![Cielo nocturno · Monterrey](/uploads/30daymapchallenge/day05-mty.webp)

## Notas y metodología

## Insumos y periodo

El World Atlas of Artificial Night Sky Brightness de Falchi et al. aporta el brillo artificial cenital en mcd/m². Se basa en VIIRS de 2014 y se publicó en 2016. No representa directamente la iluminación de 2025 o 2026. El proyecto recorta tres ventanas de 80 × 80 km a resolución de trabajo de 1 km, con vecino más cercano. Los límites geoestadísticos de INEGI son de diciembre de 2025 y se usan solo como referencia cartográfica.

El cielo astronómico se fija al 5 de noviembre de 2026 a las 22:00, hora del centro de México, que corresponde al 6 de noviembre a las 04:00 UTC. Se usa el catálogo Yale BSC5 hasta V ≤ 6.5. En cada celda se calculan individualmente las coordenadas terrestres de su centro, la posición horizontal de las estrellas y los números visibles y de referencia.

## Brillo y magnitud límite

Con A el brillo artificial cenital y B0 = 0.174 mcd/m², el brillo total y magnitud superficial se aproximan por:

```text
B = A + B0
μ = 22 − 2.5 log10(B / 0.174)
m_lim = 7.93 − 5 log10(10^(4.316 − μ / 5) + 1)
```

La última expresión es la relación Schaefer/Knoll presentada por Birriel et al. (2014). El cielo de referencia usa A = 0. La aplicación a visibilidad humana es aproximada.

## Geometría para cada celda

El centro de cada cuadrícula se transforma de UTM a longitud y latitud geodésicas. Astropy transforma el catálogo ICRS a coordenadas aparentes TETE de la fecha. El tiempo sidéreo aparente local se calcula para la longitud de cada celda. Para cada estrella se usa:

```text
H = tiempo sidéreo aparente local − ascensión recta aparente
sin(h) = sin(latitud) sin(declinación) + cos(latitud) cos(declinación) cos(H)
m_obs = V + k / sin(h), con k = 0.15
```

Se incluyen estrellas con altura h ≥ 60°. El código procesa bloques de 128 celdas. Se omite paralaje topocéntrico estelar y refracción. Se toma la altitud aproximada del centro urbano para la ubicación terrestre, sin modelar relieve ni cambios locales de extinción. La transformación numérica se contrastó con AltAz directo de Astropy en nueve puntos.

## Porcentaje por celda



## Reproducción y código

```sh
python3 day05/cielo_2014_por_celda/mapa.py
```
