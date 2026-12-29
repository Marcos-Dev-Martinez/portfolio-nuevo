---
titulo: Mis Vinilos
linea: ia
orden: 40
tipo: App para iPhone, uso personal
fecha: Noviembre de 2026
con: Swift, SwiftUI, SwiftData, Vision, Discogs, Claude
imagen: vinilos.webp
alt: Dos pantallas de Mis Vinilos, la colección y la ficha de un disco de Frank Sinatra
codigo: https://github.com/Marcos-Dev-Martinez/MisVinilos
resumen: Mi colección de vinilos: los añado con una foto y salen la portada y las canciones.
encorto: es mi colección de discos en el iPhone. Hago una foto al vinilo, sale su portada y puedo escuchar un trozo de cada canción.
buscador: Mis Vinilos, app para catalogar discos
descripcion: Mis Vinilos es una app para iPhone: haces una foto al disco y busca la portada y las canciones en Apple Music y Discogs. Hecha con SwiftUI y Claude.
---

## Para qué sirve

Tengo unos 30 vinilos, sobre todo de Frank Sinatra y jazz, y quería tenerlos a mano. Un contador lleva la cuenta de la colección, y cada disco tiene su ficha con el año, el sello, el género y mis notas.

:::imagenes
vinilos-coleccion.webp | La colección, con el contador de discos, canciones y horas de música
vinilos-disco.webp | La ficha de un disco, con sus canciones y la duración de cada una
:::

## Cómo se añade un disco

1. La cámara lee el código de barras. Si el disco no tiene, porque muchos antiguos no lo llevan, lee el texto de la portada.
2. La app busca primero en Apple Music.
3. Si esa edición no está, salta sola a Discogs, una base de datos de discos hecha por coleccionistas.

Discogs guarda la posición de cada canción, como A1 o B2, y la app las agrupa por caras, como en el disco de verdad.

## Cómo está hecha

- La colección se guarda en el iPhone, sin servidor ni cuenta.
- La clave de Discogs se escribe en los ajustes y se guarda en el Llavero del iPhone. En el código no hay ninguna clave, y por eso puede ser público.
- Tiene modo claro, modo oscuro y una animación del vinilo saliendo de su funda.

## Quién hizo qué

:::reparto
yo: Hice antes un prototipo web y elegí los colores.
yo: Dirigí el diseño y la probé con mis discos.
ia: Claude escribió el código en Swift.
:::

No está en la App Store: se instala desde Xcode.
