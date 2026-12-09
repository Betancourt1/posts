---
title: "Matices sobre rentas y gráficas"
date: 2026-12-08
draft: true
tags: []
summary: "¿Qué hace que un dato sea cierto?"
hidden: true
essay: false
pinned: false
technical: false
---

## Un tweet
El día de hoy, una buena persona publicó el siguiente tweet en torno a la vivienda en CDMX:

![Matices sobre rentas y gráficas](/uploads/2026/12/screenshot-2026-12-08-at-21-07-13-elenoam-on-x-contrario-a-los-sesgos-que-uno-puede-tener-por-los-precios-de-los-alquileres-en-la-roma-o-condesa-la-realidad-es-que-la-mitad-de-los-alquileres-en-cdmx-estan-por-debajo-de-5-500-https-t-co-murivh-1796785649861.png)

Lo primero que salta a la vista es una gráfica de barras que referencia a la Encuesta Nacional de Vivienda (2026) [^note-1] Luego podemos leer que el usuario dice que la mitad de los alquileres están por debajo de $5,500 MXN —supongo que al mes—. 

## Qué significa que un dato sea cierto
En mi empleo a menudo le digo a las personas que ningún dato es falso salvo que haya sido manipulado de alguna manera; pero eso no significa que todos los datos que hablan sobre un tema responden a cualquier pregunta que se haga sobre ellos. Saber cuántos días al año llueve en mi ciudad me puede servir para saber si es útil que compre un impermeable, **pero es un dato bastante inútil para decidir si hoy tengo que llevar el impermeable conmigo**. 

Un dato no es ni más ni menos que un registro de algo que ocurrió. Puede estar más o menos agregado, estructurado, normalizado o auditado, pero es trabajo nuestro asignarle un valor de verdad de acuerdo al discurso que extraigamos de él. Siguiendo nuestro ejemplo, digamos que en nuestra ciudad llueve $n$ días al año. Puede parecer justo afirmar que en nuestra ciudad _llueve mucho_, ¿verdad? Bueno, pues no necesariamente, ¿Mucho con respecto a qué lugar?, ¿en qué temporada?, ¿con qué intensidad? Responder esas preguntas es la diferencia entre estar o no de acuerdo con la sentencia. **Contextualizar un dato es importante para saber qué preguntas nos ayudará a responder de forma oportuna**.

En general, es más interesante juzgar la veracidad de un discurso que de un dato. Aunque desde luego decidir si un dato es fiable, de calidad y verídico tiene su lugar, no suele ser necesario recurrir a datos falsos para proclamar un discurso falso. Suele haber dos estrategias en este sentido: cambiar intencionalmente el contexto entero del dato o quitarle todo el contexto posible para que el lector le atribuya el que mejor le parezca (a menudo sin saber que lo está haciendo). 

## ¿La renta en CDMX es cara?
Dicho todo lo anterior, que no creo que haya sido nada complejo, ¿la renta de CDMX es cara? Creo que cualquiera que haya intentado vivir ahí se asombraría si le dices que, pese a sus _sesgos_, en realidad la mitad de las rentas cuestan menos de $5,500 MXN. Y, aún así, tal parece ser la información del ENVI, ¿entonces qué hacemos con eso? 

Claramente no pondré en duda un dato del ENVI, pero sí puedo contextualizarlo para saber en qué condiciones se recolectó la información, cuál es su tamaño muestral, su metodología, etc. Entonces...

### La metodología del ENVI
La ENVI 2026 preguntó directamente a residentes de viviendas seleccionadas cuánto pagan al mes por la vivienda que habitan. La población objetivo fueron las **viviendas particulares habitadas**. En el cuestionario, primero se identifica si la vivienda es rentada (P7_1 = 1). Después se pregunta, entre otras cosas, quién la renta, si existe contrato vigente y el motivo para rentar. La pregunta P7_9 registra cuánto se paga al mes por la vivienda y el campo admite también respuestas como “nada”, “no responde” y “no sabe”.

Para CDMX, los microdatos contienen 483 viviendas identificadas como rentadas; de ellas, 461 tienen un pago mensual positivo y conocido. Esta muestra es suficiente para describir a la entidad completa, pero no para describir cada una de sus alcaldías. Por eso no es posible desagregar esta información de forma grácil. 

Resumiendo, el ENVI[^note-2]

1. Busca a personas que ya recidan en un lugar.
2. Les pregunta si la propiedad es rentada.
3. Les pregunta cuánto rentan.
4. La superficie de construcción.

Así, **el ENVI nos dice cuánto paga de renta la gente que ya está rentando**. Dicho esto, ¿qué nos dice el ENVI?



[^note-1]: La encuesta original puede encontrarse por [acá](https://www.inegi.org.mx/programas/envi/2026/).

[^note-2]: Hay más matices, en este texto no hablo del factor de expansión, por ejemplo. Tampoco lo pretendo y hablar sobre eso no creo que aporte a la discusión pero que sepas que no ignoro que existe.
