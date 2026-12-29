---
titulo: Coasterle
linea: webs
orden: 30
tipo: Juego diario
fecha: 2026
con: HTML, CSS, JavaScript, Firestore, acceso con Google
imagen: coasterle.webp
alt: Partida de Coasterle con tres intentos, con casillas en verde y en rojo
web: https://quiz-entrediosesyatracciones.web.app/coasterle.html
boton: Jugar ahora
codigo: https://github.com/Marcos-Dev-Martinez/entrediosesyatracciones
resumen: Un Wordle de atracciones de parques españoles, con seis intentos al día, rachas y ranking.
encorto: es un Wordle de atracciones. Cada día hay una atracción misteriosa de un parque español y tienes seis intentos para adivinarla.
buscador: Coasterle, el Wordle de los parques españoles
descripcion: Coasterle es un juego diario para adivinar una atracción de un parque español en seis intentos, con rachas y ranking. Cómo se juega y cómo está hecho.
---

## Para qué sirve

Forma parte de Entre Dioses y Atracciones, mi web para fans de los parques españoles. El quiz se juega una vez; Coasterle está pensado para volver cada día y picarse con los amigos.

## Cómo se juega

Escribes el nombre de una atracción y la envías. El juego compara cuatro datos con los de la atracción del día: el parque, el tipo, el fabricante y la categoría. Si un dato coincide sale en verde, y si no, en rojo.

:::cifras
53 | atracciones
6 | parques
6 | intentos al día
:::

- Puedes jugar sin cuenta o entrar con Google.
- Guarda tu racha de días seguidos y avisa al llegar a 3, 7, 14, 30, 50 y 100.
- Al terminar, puedes compartir el resultado por WhatsApp sin desvelar la respuesta.

## Cómo está hecho

- La atracción del día sale de una lista fija que se recorre en orden según la fecha. Así todo el mundo juega con la misma y no se repite hasta que han salido las 53.
- El ranking del día y las estadísticas se guardan en Firestore, la base de datos de Firebase.
- Unas reglas en el servidor comprueban cada resultado antes de guardarlo.
- Si la base de datos rechaza el guardado, el juego te avisa en vez de callarse.
