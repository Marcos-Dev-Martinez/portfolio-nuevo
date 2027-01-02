# Portfolio de Marcos Martínez

Mi web, para que quien necesite una página me encuentre y me escriba. HTML, CSS y JavaScript, sin frameworks. Un programa pequeño de Node monta las páginas y Cloudflare las publica solo con cada push.

## El día a día

**Añadir un proyecto**

1. Copia `contenido/proyectos/_plantilla.md` con otro nombre, en minúsculas y con guiones: `mi-proyecto.md`. Si tienes Node, lo hace `npm run nuevo -- "Mi proyecto"`.
2. Guarda la captura en `imagenes/proyectos/`. Mejor si es horizontal y de 1600 × 900.
3. Rellena los datos y el texto, y borra la línea `borrador: sí`.
4. Commit y push. En uno o dos minutos está publicado.

Cuando cambies de verdad el texto de un proyecto o de un generador, puedes ponerle `cambiado: 2027-01-15` en los datos: sale en el mapa del sitio y los buscadores saben que hay algo nuevo.

Su ficha en el carrusel de la portada, su página, el índice, las fotos para móvil, la imagen para redes y el mapa del sitio se hacen solos.

**Escribir un capítulo de «Por mi cuenta»**

1. Copia `contenido/blog/_plantilla.md` con otro nombre, en minúsculas y con guiones: `mi-capitulo.md`. Con Node, lo hace `npm run capitulo -- "Mi capítulo"`.
2. Rellena los datos y el texto. Con `npm run dev` lo ves aunque sea un borrador.
3. Borra la línea `borrador: sí`, y haz commit y push.

Van por fecha y el número sale solo, igual que la imagen que se ve al compartirlo: lleva el título y el color del tema (`herramientas/compartir.mjs`). Mientras no haya ninguno publicado, la sección no aparece por ningún lado: ni el menú, ni la portada, ni Google. Un hueco `[Marcos: …]` se ve en el borrador, pero no deja publicar el capítulo hasta que lo escribas.

**Cambiar otras cosas**

| Quiero cambiar… | Está en… |
|---|---|
| Los colores | `publico/css/colores.css` |
| Dominio, correo, redes, analíticas, foto | `ajustes.js` |
| Los textos de un proyecto | `contenido/proyectos/` |
| Lo que sale en Google: tu título y tu texto | `ajustes.js` |
| Lo que sale en Google de cada proyecto | `buscador:` y `descripcion:`, en su archivo |
| Los generadores de ejercicios: título, texto y lo que sale en Google | `contenido/generadores/` |
| Los ejercicios resueltos y su PDF | `contenido/resueltos/`, y después `npm run pdf` |
| Los capítulos de «Por mi cuenta» | `contenido/blog/` |
| Los temas de los capítulos y su color | `contenido/temas.json` |
| El nombre de la sección | `SECCION`, en `plantillas/blog.mjs` |
| Los certificados | `contenido/formacion.json` |
| «Sobre mí»: textos, idiomas y conocimientos | `contenido/sobre-mi.json` |
| El CV que se descarga (sin teléfono, que la web es pública) | `plantillas/cv.html`, y después `npm run cv`, que hace `publico/cv/cv-marcos-martinez.pdf` con los colores de la web. También se abre en `marcosmartinezdev.com/cv` |
| Los grupos de proyectos y sus nombres | `contenido/lineas.json` |
| Los textos de la portada | `plantillas/inicio.mjs` |
| Los dibujos en 3D | `imagenes/formas/` |
| Cada cuánto pasa el carrusel | `CADA`, en `publico/js/portada.js` |
| Aviso legal, privacidad y cookies | `plantillas/legales.mjs` |
| El icono de la pestaña | `publico/iconos/favicon.svg`: de ahí salen todos los tamaños |

## Cómo se escribe un proyecto

Arriba, entre las dos líneas de `---`, van los datos. Debajo, el texto:

```
## Un título            → sale también en el índice de la página
Un párrafo normal.
- Una lista
1. Una lista con números
**negrita**   [un enlace](https://ejemplo.com)
```

Y hay bloques especiales. Todos se cierran con `:::`.

```
:::cifras               Números grandes
4:00 | para salir
:::

:::fichas Un título     Casillas con un número o una letra
7 | Cuadro eléctrico
:::

:::fallo                Un problema y cómo se resolvió
fallo: Qué pasaba.
arreglo: Qué cambié.
:::

:::reparto              Quién hizo qué, en los proyectos con IA
yo: Lo que hice yo.
ia: Lo que hizo la IA.
:::

:::abrir                Tarjetas con su enlace (si quieres foto, ponla delante: foto.webp | …)
Nombre | Qué es | https://ejemplo.com
:::

:::imagen foto.webp     Una captura a lo ancho
alt: Qué se ve.
pie: Lo que sale debajo.
:::

:::imagenes             Capturas verticales, una al lado de otra
foto-1.webp | Qué se ve
foto-2.webp | Qué se ve
:::
```

En los generadores valen también estos dos:

```
:::tabla Equipos por máscara    La primera línea, los títulos
Prefijo | Equipos
/26 | 62
:::

:::codigo Consulta con HAVING   Código tal cual
SELECT nombre FROM clientes;
:::
```

En los capítulos de «Por mi cuenta» valen los mismos que en los proyectos, y además:

```
:::opiniones            Tres partes: qué dije, qué contestó y qué hizo
Diciéndole que es mía | Una base brutal | Empezó con la enhorabuena.
:::

:::practica Te toca a ti    Una tarjeta con un botón
texto: Practica con el mismo generador que usé yo.
enlace: Abrir el generador de IPv4 | /generadores/ipv4/
:::
```

El dibujo del capítulo se pide con `visual:`, y es opcional: `bits 192.168.10.77/26` pinta esa dirección en 32 interruptores, `marcador Claude 10841 | Marcos 4258` pone el resultado de una partida y `opiniones` saca lo más corto del bloque `:::opiniones`.

Si falta un dato o hay algo mal escrito, la web no se publica y el mensaje dice qué archivo arreglar. La que ya estaba publicada sigue igual.

## Los generadores de ejercicios

`/generadores/` los reúne todos y se hace sola; su texto está en `plantillas/generador.mjs`. Cada uno está en `/generadores/ipv4/`, `/vlsm/`, `/averias/`, `/ipv6/` y `/sql/`. Cada uno tiene tres piezas con el mismo nombre:

- `contenido/generadores/ipv4.md`: el título, el texto de debajo y lo que sale en Google.
- `plantillas/generadores/ipv4.html`: las casillas y los botones.
- `publico/js/gen-ipv4.js`: cómo se inventa y se corrige cada ejercicio. Los 57 de SQL están escritos ahí, en `EX`. El de averías lleva una red entera: cada ping se calcula, no está escrito.

El diseño de los cinco está en `publico/css/generadores.css`. Lo que hace cada persona se guarda en su navegador (nivel, resueltos y SQL a medias) y no se envía a ningún sitio.

### Los ejercicios resueltos

`/generadores/vlsm/resueltos/` sale de `contenido/resueltos/vlsm.md`. Ahí solo están los enunciados:

```
:::vlsm Una tienda | 192.168.50.0/24
Almacén | 40
Aula | 31 | 30 ordenadores y el router
Enlace R1–R2 | 2
nota: Una explicación al final de la solución, si hace falta.
:::
```

Los pasos, la tabla y el dibujo los calcula `herramientas/vlsm.mjs` al montar la web. Si una red no cabe, no se publica y lo dice; si es aposta, se añade `cabe: no`.

El PDF lleva primero los enunciados, con la tabla en blanco, y detrás las soluciones. Se hace en el ordenador con `npm run pdf`, que usa Chrome o Edge. Si cambias un ejercicio y no lo repites, la revisión de GitHub avisa.

## Lo que se hace solo

- **Con cada push**, Cloudflare construye la web, la revisa y, si está todo bien, la publica.
- **Con cada push**, GitHub revisa enlaces internos, fotos sin descripción, títulos y contraste de los colores.
- **Con cada push**, cuando la web nueva ya está publicada, GitHub le dice a Bing qué páginas han cambiado.
- **Cada lunes**, GitHub comprueba que todos los proyectos enlazados siguen abiertos y que ningún certificado caduca en menos de 30 días. Si encuentra algo, abre un *issue* y te llega un correo.

## Verla en el ordenador

Hace falta [Node](https://nodejs.org) 22.

```
npm install
npm run dev        # abre http://localhost:8787, con los borradores del blog
npm run revisar    # la misma revisión que hace GitHub
npm run pdf        # repite los PDF de los ejercicios resueltos
npm run cv         # repite el PDF del currículum
```

## Ponerla en marcha

### 1. Publicarla en Cloudflare

1. Sube esta carpeta a un repositorio nuevo de GitHub.
2. Crea una cuenta gratuita en [dash.cloudflare.com](https://dash.cloudflare.com).
3. En **Workers & Pages**, crea una aplicación importando un repositorio, conecta GitHub y elige este.
4. Deja estos valores y publica:
   - Nombre del proyecto: `marcosmartinez`, igual que en `wrangler.jsonc`
   - Build command: `npm run build && npm run revisar` (si la revisión falla, no se publica y se queda la web de antes)
   - Deploy command: `npx wrangler deploy`

La web queda en `marcosmartinez.<tu-cuenta>.workers.dev`. Mientras no haya dominio, los buscadores no la guardan.

### 2. El dominio

`marcosmartinezdev.com`, comprado en DonDominio el 29/12/2026. Caduca el 29/12/2027.

1. En Cloudflare, **Domains → Onboard a domain**, con el plan gratuito. Te da dos *nameservers*.
2. En DonDominio, cambia los *nameservers* del dominio por esos dos y espera a que Cloudflare diga **Active**.
3. En Cloudflare, en **DNS**, borra los registros de `@` y de `www` que haya traído de DonDominio, si los hay.
4. El dominio va en `url`, en `ajustes.js`, y en `routes`, en `wrangler.jsonc`. Con el commit y el push se encienden solos el mapa del sitio, la imagen para redes y los buscadores.
5. Para que `www` lleve a la buena: en **DNS**, un registro **A** de nombre `www` a `192.0.2.0`, con la nube naranja, y en **Rules**, la plantilla **Redirect from www to root**.

### 3. Las analíticas

- **Google Analytics:** crea la propiedad y pega su identificador (`G-…`) en `ajustes.js`. El aviso de cookies y las páginas legales cambian solos. En la propiedad, pon la retención de datos en 2 meses.
- **Cloudflare Web Analytics:** crea el sitio y pega el `token` en `ajustes.js`.

### 4. Que te encuentren

La parte de la web ya está hecha y se actualiza sola: títulos, textos, datos sobre quién eres, mapa del sitio e imágenes. Con el dominio puesto, falta esto, una sola vez:

1. **Google Search Console:** añade el dominio, verifícalo por DNS y envía `sitemap.xml`. En «Inspección de URLs», pide que indexe la portada. En Ajustes → IA generativa en la Búsqueda, comprueba que está en «Incluir».
2. **Bing Webmaster Tools:** importa el sitio desde Search Console, o añádelo a mano y verifícalo por DNS. De Bing beben Copilot y otras IA.
3. **El aviso a Bing** (IndexNow) ya está puesto: lo manda `.github/workflows/avisar.yml` con la clave de `ajustes.js`. Se ve en GitHub, en **Actions → Avisar a Bing**, y en Bing Webmaster Tools, en **IndexNow**. Crawler Hints, el de Cloudflare, no sirve aquí: no avisa de las webs publicadas con Workers. En los ajustes de rastreadores de IA de Cloudflare, deja permitidos los de búsqueda.
4. **El mismo nombre en todas partes:** «Marcos Martínez, desarrollador web y de apps en Valencia» en LinkedIn y GitHub, los dos con el enlace a esta web.
5. **Enlaces desde tus webs:** un «Hecho por Marcos Martínez» en el pie de cada una, apuntando aquí.

### 5. La web antigua

Hecho el 31/12/2026: la de Firebase manda a la nueva. En su `firebase.json`, dentro de `hosting`. La portada lleva su propia regla porque la otra no la coge:

```json
"redirects": [
  { "source": "/", "destination": "https://marcosmartinezdev.com/", "type": 301 },
  { "source": "/:path*", "destination": "https://marcosmartinezdev.com/:path", "type": 301 }
]
```

## Cómo está organizado

```
ajustes.js          lo que cambia de un día para otro
contenido/          los textos
imagenes/           las capturas originales
plantillas/         el HTML de cada tipo de página
publico/            estilos, guiones, tipografías, iconos y librerías
herramientas/       lo que monta y revisa la web
wrangler.jsonc      cómo se publica en Cloudflare
.github/workflows/  las revisiones automáticas
dist/               la web ya montada (se genera sola, no se sube)
```

Las tipografías son Saira Condensed y Overpass, con licencia SIL Open Font License 1.1. El SQL lo ejecuta [sql.js](https://sql.js.org) 1.17.0, con licencia MIT. Los iconos de correo, LinkedIn y GitHub son de Bootstrap Icons, con licencia MIT.
