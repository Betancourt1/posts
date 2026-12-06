---
title: "30DayMapChallenge"
date: 2026-11-30
tags: ["cartografia", "mapas", "datos", "python"]
summary: "18 días y 42 visualizaciones cartográficas entre mapas estáticos, simulaciones y aplicaciones interactivas."
card_size: "hero"
cover: "/uploads/30daymapchallenge/day23-petricor.webp"
featured: true
highlights: ["18 días documentados con 42 visualizaciones individuales", "Pipelines reproducibles con verificación de procedencia", "Incluye apps interactivas (Topo Synth y La ciudad en alquiler)"]
period: "Noviembre 2026"
project_layout: "map-mural"
project_links:
  - type: "demo"
    label: "Topo Synth (Día 11)"
    href: "https://sonidomap.fbetancourt.work/"
  - type: "demo"
    label: "La ciudad en alquiler (Día 25)"
    href: "https://rentas.fbetancourt.work/"
role: "Cartografía, datos y código"
status: "live"
technologies: ["Python", "uv", "GIS", "NetLogo", "Web"]
---

## ¿Qué es esto?
Este proyecto reúne los 18 días que completé durante el **#30DayMapChallenge**. Arriba aparecen todas las visualizaciones individuales mezcladas en un solo mural: cada mapa te lleva a la entrada de su día, donde documento la pregunta, el proceso, las fuentes de datos y el código para reproducirlo.

## ¿Por qué mapas?
Todo lo que le pasa a los humanos, les pasa en un lugar. Así que los mapas han sido, desde tiempos inmemoriales, una forma común de entender nuestro medio y cómo nos desenvolvemos en él. Un ejemplo típico de la importancia de los mapas es la historia de John Snow, quien creía que ciertos brotes de cólera en Londres durante el siglo XIX se propagaban por medio del agua contaminada; él demostró esta hipótesis creando el mapa que ves abajo y usando diagramas de voronoi alrededor de los pozos de la zonas con más infectados [^note-1]. 

![30DayMapChallenge](/uploads/2026/12/mapa-2-1796537268126.png)

En general, los mapas nos permiten ganar una perspectiva que estuvo más bien velada de la humanidad por mucho tiempo. Si bien, podría decirse que hemos tenido mapas desde hace siglos, su realización y distribución no estaba tan democratizada como lo están ahora. En algún sentido, tenemos una perspectiva especial del espacio que no tienen nuestros antecesores. 

## Sobre estos mapas míos...
Este año he decidido hacer varios mapas por el #30DayMapChallenge y los he condensado aquí. Cada imagen lleva a un desglose del mapa donde, al igual que aquí justo ahora, diré muchas cosas sobre el mapa en cuestión (cómo se me ocurrió, cómo lo hice, etc.). No creo que escriba algo en todos, pero en todos estará al menos un enlace al código en github por si gustas replicarlo. 

En general intenté pensar en conceptos novedosos para mapear. Esto, para ser sincero, debido a que soy demasiado inexperto con este tipo de visualizaciones de datos y sabía que no iba a ser capaz de traer nada particularmente innovador desde el apartado visual. Pensé que la mejor estrategia sería concentrar el valor del mapa en cosas que se me dan mejor, como el scrapping de datos, la ingeniería de software y la estadística. Esto puede resultar en mapas con buenas ideas pero ejecuciones no tan interesantes. Espero con el tiempo mejorar en ese otro sentido. 

## Sobre esta tecnología tan amada y tan odiada
Son tiempos problemáticos, así que me gustaría dejar en claro que, por supuesto, hice uso de modelos de lenguaje para programar casi todo el código de los mapas aquí expuestos [^note-2]. Haz con esa información lo que desees. 

[^note-1]: No pretendo dar una lección de historia, si te llama la atención esta historia, puedes leerla [aquí](https://culturacientifica.com/2019/04/11/el-mapa-del-colera-de-john-snow/).

[^note-2]: En realidad, casi todo lo que programo desde hace como un año es a través de modelos de lenguaje. Al menos desde GPT Codex 5.2 que no programo directamente nada y al menos desde GPT 5.6 Sol que renuncié a la idea de leer absolutamente todo el código resultante de un modelo de lenguaje.
