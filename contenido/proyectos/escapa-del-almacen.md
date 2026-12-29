---
titulo: Escapa del almacén
linea: ia
orden: 5
tipo: Proyecto de clase, 1.º de SMR
fecha: Octubre de 2026
con: HTML, CSS, JavaScript, Web Audio, Claude
imagen: escapa.webp
alt: Pantalla para elegir sala, el almacén o el taller de informática, con cuatro minutos en el reloj
web: https://escapa-del-almacen.web.app
boton: Jugar ahora
codigo: https://github.com/Marcos-Dev-Martinez/escapadelalmacen
resumen: Dos escape rooms sobre seguridad en el trabajo. Corrige los riesgos y consigue el código de salida en cuatro minutos.
encorto: son dos escape rooms sobre seguridad en el trabajo. Corriges los riesgos de cada sala, consigues el código y sales en menos de cuatro minutos.
buscador: Escape room de seguridad en el trabajo
descripcion: Escapa del almacén: dos escape rooms para el navegador sobre seguridad en el trabajo. Corrige los riesgos, consigue el código y sal en cuatro minutos.
---

## Para qué sirve

Es un trabajo sobre condiciones de seguridad. En vez de leer una lista de riesgos, hay que encontrarlos y corregirlos contrarreloj. Se abre desde un enlace, se juega en solitario y no pide instalar nada ni registrarse.

## Cómo se juega

Eliges sala. Cada riesgo que corriges te da una cifra del candado de la puerta y, con las cuatro, contestas una última pregunta y sales. El código cambia en cada partida.

:::fichas Sala 1: el almacén
7 | Cuadro eléctrico
2 | Altillo
9 | Papelera ardiendo
4 | Pasillo bloqueado
:::

:::fichas Sala 2: el taller de informática
3 | Rack en llamas
8 | Termostato
1 | Estantería
6 | Mesa de reparación
:::

:::cifras
4:00 | para salir
−10 s | por cada fallo
2 | salas, cada una con su récord
:::

## Cómo está hecho

- Una sola página con HTML, CSS y JavaScript, sin frameworks.
- El pasillo con humo del almacén es un laberinto con un plano distinto en cada partida.
- Los sonidos se generan en el navegador con la Web Audio API. No hay archivos de audio.
- El contenido sale del INSST y de los Reales Decretos 486/1997 y 485/1997, y se repasa al final con sus fuentes.

:::fallo
fallo: En portátiles con poca altura, los enlaces del aviso legal quedaban fuera de la pantalla, porque la portada no dejaba bajar.
arreglo: Pasaron a la cabecera, la página recuperó el scroll y se comprobó en nueve tamaños de ventana.
:::

## Quién hizo qué

:::reparto
yo: La idea de contar la seguridad en el trabajo con un escape room.
yo: El desarrollo: las salas, los riesgos, cómo se juega y las pruebas.
ia: Claude escribió el código, en una sola página con HTML, CSS y JavaScript.
:::

## Accesibilidad y privacidad

Se puede jugar con el teclado y los textos cumplen el contraste AA. No guarda datos de quien juega: el récord se queda en su propio navegador.
