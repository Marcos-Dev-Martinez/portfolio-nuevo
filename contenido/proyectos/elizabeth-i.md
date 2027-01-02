---
titulo: Elizabeth I
linea: webs
orden: 40
tipo: Proyecto de clase, en inglés
fecha: Curso 2025-2026
con: HTML, CSS, JavaScript, Realtime Database
imagen: elizabeth.webp
alt: Portada de la web sobre Isabel I, en negro y dorado, con su retrato
web: https://queen-elizabeth-i.web.app
boton: Ver web
codigo: https://github.com/Marcos-Dev-Martinez/elizabeth
resumen: Una web sobre Isabel I que termina en un quiz al que toda la clase juega desde el móvil.
encorto: es mi trabajo de inglés de 4.º de ESO convertido en web. Cuenta la vida de Isabel I de Inglaterra y acaba en un quiz al que juega toda la clase desde el móvil.
buscador: Web sobre Isabel I de Inglaterra con quiz
descripcion: Proyecto de clase en inglés: la vida de Isabel I de Inglaterra contada en una web que acaba en un quiz en directo para jugar toda la clase desde el móvil.
---

## Para qué sirve

En vez de una presentación con diapositivas, hice una web en la que cada sección es una diapositiva: quién era, su vida en una línea de tiempo de 1533 a 1603, sus logros, sus problemas, mi opinión y algunas curiosidades.

## Cómo funciona el quiz

1. En el proyector se abre la pantalla del anfitrión, que enseña un código de cuatro letras y números.
2. Cada persona entra desde su móvil con ese código y un nombre.
3. Salen 15 preguntas, con 20 segundos para cada una. Cuanto antes aciertas, más puntos.
4. Después de cada pregunta se ve la clasificación con los diez primeros.

:::cifras
15 | preguntas
20 s | para cada una
1.000 | puntos como mucho por acierto
:::

Después jugué contra una IA y perdí. Lo cuento en [Perdí contra una IA en mi propio quiz](/por-mi-cuenta/perdi-contra-una-ia-en-mi-propio-quiz/).

## Cómo está hecho

- El quiz no usa la librería de Firebase: habla con la base de datos con peticiones normales del navegador.
- Las pantallas preguntan si hay novedades cada segundo y pico, y así van todas a la vez.
- El estilo es de la época Tudor: negro, dorado y la letra Cinzel, que imita las inscripciones romanas.

:::fallo
fallo: La página pesaba 16 MB, porque las imágenes iban metidas dentro del propio HTML.
arreglo: Saqué cada imagen a su archivo, con su tamaño indicado y carga diferida. La web pasó de 16 MB a 1 MB.
:::
