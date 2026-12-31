---
titulo: Generador de averías
corto: Averías
linea: generadores
orden: 25
tipo: Generador de ejercicios
fecha: Diciembre de 2026
con: HTML, CSS, JavaScript, Claude
imagen: averias.webp
alt: Generador de averías con el plano de una red pequeña a la izquierda y una terminal con un ping que falla a la derecha
web: /generadores/averias/
boton: Abrir generador
resumen: Un equipo no llega a otro y hay que averiguar por qué, con ping, ipconfig y comandos de Cisco.
encorto: te da una red con una sola cosa mal. Pruebas comandos en cada aparato, como harías de verdad, y dices dónde está la avería.
buscador: Generador de averías de red: cómo es
descripcion: Cómo es mi generador de averías de red: ocho averías distintas, una terminal que contesta de verdad, las pistas que da y quién hizo qué.
---

## Para qué sirve

Los otros generadores entrenan el cálculo: sacar una máscara o repartir una red. Pero cuando algo no funciona nadie te da el ejercicio escrito. Te dicen que un ordenador no va y tienes que encontrar el motivo.

## Las ocho averías

:::fichas En los equipos
1 | IP de otra red
2 | Máscara mal puesta
3 | Puerta de enlace mal puesta
4 | DNS mal puesto
5 | La misma IP en dos equipos
:::

:::fichas En la red
6 | Puerto del router apagado
7 | Router con otra IP
8 | Puerto del switch en otra VLAN
:::

Puedes pedir una mezcla o solo las de un tipo, y elegir entre redes /24 o con subredes, que obligan a calcular dónde empieza y dónde acaba cada una.

## La terminal contesta de verdad

Las respuestas no están escritas de antemano. Cada ping sigue el camino del paquete: mira si el destino es de su red, busca la puerta de enlace, pasa por el router y comprueba que la respuesta sepa volver. Por eso puedes probar lo que quieras, en el orden que quieras.

En los equipos funcionan ping, ipconfig y nslookup. En el router y en los switches, «show ip interface brief» y «show vlan brief», también abreviados.

## Lo que ayuda a entenderlo

- Si fallas, te dice si has acertado el sitio o el tipo de avería y te da una pista. No te la resuelve.
- Al acertar, la avería se arregla y se repite la prueba que fallaba.
- La solución explica con qué comando se veía y cómo se arregla.

## Quién hizo qué

:::reparto
yo: Le pedí opinión sobre mis generadores a la IA de Google y de ahí salió la idea. Elegí que hubiera averías de todo tipo y que tocara investigar, sin los datos a la vista.
ia: Claude escribió el código y lo probó con miles de averías al azar, para comprobar que todas se podían encontrar.
:::
