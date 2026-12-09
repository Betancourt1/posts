---
title: "Matices sobre rentas y gráficas"
date: 2026-12-08
draft: true
tags: []
summary: "¿Qué hace que un dato sea cierto?"
hidden: true
essay: false
pinned: false
technical: true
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

![Matices sobre rentas y gráficas](/uploads/2026/12/image-1796792351361.png)

Si analizamos por rango de renta, vemos que la mayor concentración se encuentra debajo de los $7499 MXN. Esto quiere decir que, en general, la gente que ya renta una vivienda, lo hace con una mediana de ~$5500 MXN. Esta observación es importante. Pero veamos qué más podemos saber, porque nos interesaría también desagregar estos datos por metro cuadrados, algo que podemos llegar a aspirar porque la encuesta mide la superficie de construcción.

![Matices sobre rentas y gráficas](/uploads/2026/12/image-1796792548557.png)

Hemos perdido algo del tamaño de la muestra, pero podemos ver que la mediana se encuentra en torno a los $100 MXN por metro cuadrado al mes. No hemos demostrado que metros cuadrados se correlacione con precio de renta, pero podemos intentar hacerlo.

![Matices sobre rentas y gráficas](/uploads/2026/12/image-1796792842909.png)

Viendo esta gráfica[^note-3], hay una clara pista de que más metros cuadrados se correlacionan con renta más cara. Así que podemos saber que la muestra del ENVI se comporta justo como esperaríamos que se comportara el mercado en general. 

¿Qué pasa con la antigüedad? Eso no lo pregunta la encuesta, aunque pregunta si hace cinco años todos los integrantes del hogar ya vivían en esa vivienda. Obviamente los que recién se mudaron pertenecen al conjunto de personas cuyos miembros no vivían ahí hace cinco años, así que vale la pena ver qué nos dice esa agregación.

![Matices sobre rentas y gráficas](/uploads/2026/12/image-1796793193799.png)

Parece ser que tener al menos un miembro en la familia recién llegado se correlaciona con una vivienda más cara en algún grado. Tampoco es extraño. 

### Mecanismos
La diferencia entre meramente observar datos y analizarlos es la de proveer un mecanismo que los explique. Así que me detendré aquí para decir algunas cosas. 

1. Es razonable ver por qué más metros cuadrados se correlacionan, en lo general, con una mayor renta.
2. Así mismo, una propiedad que está en el mercado no estará sujeta necesariamente a la misma subida de precios que una propiedad cuyo contrato es antigüo. Por lo que es razonable ver por qué una persona que vive en el mismo sitio desde hace más años puede llegar a ver una renta más barata en lo general.
3. Lo anterior explica por qué las rentas de la muestra parecen estar tan desconctadas de lo que algunos experimentan como el mercado de la vivienda en Ciudad de México. Simplemente la encuesta no pregunta cuánto cuesta la renta de una vivienda en oferta, sino que pregunta cuánto se paga en viviendas que ya están en renta.

Entonces, ¿la renta en CDMX es cara? 

## Mercado Libre y sus sesgos
Si estoy por rentar una vivienda, ¿es más razonable preguntar cuánto pagan de renta a quienes ya habitan una vivienda o a quienes ofertan una vivienda en renta? Ambas acciones me darán información del mercado que son importantes. La primera quizá me dirá cómo evolucionan las rentas, cómo de bien se vive en según qué zonas, etc. Lo segundo, por su parte, me dirá qué viviendas puedo considerar candidatas a rentar. Dicho eso, ¿dónde busco vivienda? Existe AirBnb, Mercado Libre, Inmuebles24, Facebook Marketplace, el boca a boca, amigos, la suerte[^note-4]. 



[^note-1]: La encuesta original puede encontrarse por [acá](https://www.inegi.org.mx/programas/envi/2026/).

[^note-2]: Hay más matices, en este texto no hablo del factor de expansión, por ejemplo. Tampoco lo pretendo y hablar sobre eso no creo que aporte a la discusión pero que sepas que no ignoro que existe.

[^note-3]: WTF! ¿hay una persona con una vivienda de 700 metros cuadrados a menos de $15,000 MXN mensuales? Dios tiene sus favoritos. Claramente un outlier. También hay una persona con 100 metros cuadrados a $70,000; extrañamente eso no me escandaliza tanto. Supongo que nos es más fácil asumir lo caro que lo barato, idk.

[^note-4]: Como la del kbron con una renta de $15,000 MXN en una propiedad de 700 metros cuadrados.
