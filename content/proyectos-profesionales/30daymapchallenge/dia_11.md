---
title: "Día 11 · Sound — Topo synth"
slug: "dia-11"
date: 2026-11-11
draft: false
order: 11
piece_type: note
summary: "Sintetizador topográfico interactivo que convierte perfiles de elevación en señal sonora."
image: "/uploads/30daymapchallenge/day11-topo-synth.webp"
tags:
  - 30daymapchallenge
  - cartografia
---

![Topo synth · Sintetizador topográfico](/uploads/30daymapchallenge/day11-topo-synth.webp)

**Aplicación interactiva:** [https://sonidomap.fbetancourt.work/](https://sonidomap.fbetancourt.work/)


## Notas y metodología

**Official challenge date:** November 11, 2026 (`2026-11-11`).  
**Official theme:** Senses: Sound — [2026 theme calendar](https://30daymapchallenge.com/2026/).  
**Concept:** Topographic Soundscapes · Sonificación del Relieve Terrestre.

Traducción directa de la geomorfología y perfiles de elevación de la corteza terrestre en ondas sonoras físicas, espectros armónicos y síntesis acústica en tiempo real. La superficie del planeta tratada como un osciloscopio cartográfico continuo.

---

## 1. Fundamento Matemático y Acústico

Cualquier transecto o trayectoria continua trazada sobre la Tierra define una función de elevación $z(x)$. Al recorrerla a velocidad constante, el espacio se transpone al dominio temporal $t$, generando una señal acústica audible:

1. **Frecuencia Fundamental y Tono ($f(t)$):**
   Mapeo exponencial de altitud a frecuencia en el rango auditivo humano:
   $$f(t) = f_{\min} \cdot \left(\frac{f_{\max}}{f_{\min}}\right)^{\frac{z(t) - z_{\min}}{z_{\max} - z_{\min}}}$$
   Donde las fosas y valles profundos resuenan en bajos profundos ($110\text{–}130\text{ Hz}$, octavas 2–3) y las cumbres nevadas cantan en agudos cristalinos ($700\text{–}880\text{ Hz}$, octavas 5–6).

2. **Timbre y Aspereza por Gradiente de Pendiente ($|\nabla z|$):**
   La inclinación local $|\frac{dz}{dx}|$ modula la distorsión armónica y sobretonos metálicos mediante modulación en frecuencia (FM):
   $$y(t) = \sin\Big(\phi(t) + I_{\text{FM}}(t) \cdot \sin(2.5\,\phi(t))\Big) + \alpha(t)\sin(2\,\phi(t))$$
   Valles planos suenan como tonos puros o flautas; acantilados y paredes verticales introducen riqueza tímbrica, armónicos impares y aspereza auditiva.

3. **Espectro de Potencia Espacial (FFT) y Entropía Armónica:**
   $$\text{FFT}\{z(x)\} \longrightarrow \text{PSD}(\xi)$$
   - **Centroide tímbrico:** $\bar{\xi} = \frac{\sum \xi \cdot \text{PSD}(\xi)}{\sum \text{PSD}(\xi)}$ (ciclos por kilómetro).
   - **Entropía armónica / Spectral Flatness:** Mide si el relieve se comporta como una onda senoidal suave ($\to 0$) o como ruido fractal rugoso ($\to 1$).

---

## 2. Componentes del Backend (`day11/backend/` y `day11/server.py`)



## Reproducción y código

```sh
python3 -m http.server 8011 --directory day11/sites/topo-synth-work-v3/dist
```
