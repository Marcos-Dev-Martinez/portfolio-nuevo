// El marco de todas las páginas: cabecera, pie, metadatos y aviso de cookies.
import { esc } from '../herramientas/markdown.mjs';
import { SECCION } from './blog.mjs';

export const flecha = '<svg class="flecha" viewBox="0 0 74 50" aria-hidden="true"><path d="M2 25 H66 M44 5 L66 25 L44 45"/></svg>';
export const fuera = '<span class="oculto"> (se abre en otra pestaña)</span>';
// Las páginas de esta web se abren en la misma pestaña; las demás, en otra
export const enlaceFuera = (url, texto, clase = '', de = '') => url.startsWith('/')
  ? `<a href="${esc(url)}"${clase ? ` class="${clase}"` : ''}>${esc(texto)}${de ? `<span class="oculto"> ${esc(de)}</span>` : ''}</a>`
  : `<a href="${esc(url)}" target="_blank" rel="noopener"${clase ? ` class="${clase}"` : ''} data-evento="salir">${esc(texto)}${de ? `<span class="oculto"> de ${esc(de)}</span>` : ''}${fuera}</a>`;

export function pagina(w, { ruta, titulo, tituloCompartir = titulo, descripcion, clase, cuerpo, og, jsonld, guiones = [], estilos = [], inicio = false, noindex = false, tipoOg = 'website' }) {
  const a = w.ajustes;
  const abs = (r) => (a.url ? a.url + r : r);
  const tituloFinal = inicio ? `${a.nombre} | ${a.tituloGoogle}` : `${titulo} | ${a.nombre}`;
  const oculta = noindex || !a.url;
  const js = [...guiones, ...(a.googleAnalytics ? ['medicion'] : [])];

  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(tituloFinal)}</title>
<meta name="description" content="${esc(descripcion)}">
${oculta ? '<meta name="robots" content="noindex">' : `<meta name="robots" content="max-image-preview:large">\n<link rel="canonical" href="${abs(ruta)}">`}
<meta property="og:type" content="${tipoOg}">
<meta property="og:locale" content="es_ES">
<meta property="og:site_name" content="${esc(a.nombre)}">
<meta property="og:title" content="${esc(inicio ? tituloFinal : tituloCompartir)}">
<meta property="og:description" content="${esc(descripcion)}">
${a.url ? `<meta property="og:url" content="${abs(ruta)}">\n<meta property="og:image" content="${abs(og || w.og)}">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n<meta name="twitter:card" content="summary_large_image">` : ''}
${a.searchConsole ? `<meta name="google-site-verification" content="${esc(a.searchConsole)}">` : ''}
<meta name="theme-color" content="${w.colores.fondo}">
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/web.webmanifest">
<link rel="preload" href="${w.fuentes.titulos}" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${w.fuentes.texto}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${w.css}">
${estilos.map((e) => `<link rel="stylesheet" href="${e}">`).join('\n')}
${js.map((n) => `<script type="module" src="${w.js[n]}"${n === 'medicion' ? ` data-ga="${esc(a.googleAnalytics)}"` : ''}></script>`).join('\n')}
${a.cloudflareAnalytics ? `<script type="module" src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='${esc(JSON.stringify({ token: a.cloudflareAnalytics })).replace(/&quot;/g, '"')}'></script>` : ''}
${jsonld ? `<script type="application/ld+json">${JSON.stringify(jsonld).replace(/</g, '\\u003c')}</script>` : ''}
</head>
<body class="${clase}">
<a class="saltar" href="#contenido">Saltar al contenido</a>
${a.googleAnalytics ? aviso() : ''}
${inicio ? cabeceraInicio(w) : cabecera(w, ruta)}
<main id="contenido" tabindex="-1">
${cuerpo}
</main>
${pie(w, inicio)}
</body>
</html>
`.replace(/\n{2,}/g, '\n');
}

const redesArriba = (w) => `<ul class="cabecera-redes">${redes(w).filter((r) => r.id !== 'correo').map((r) => icono(w, r)).join('')}</ul>`;

const cabecera = (w, ruta) => `<header class="cabecera ancho" id="arriba">
<a class="marca" href="/">${esc(w.ajustes.nombre)}</a>
<nav aria-label="Principal">
<ul>
<li><a href="/#red">Proyectos</a></li>
<li><a href="/#sobre-mi">Sobre mí</a></li>
<li><a href="/generadores/"${ruta === '/generadores/' ? ' aria-current="page"' : ruta.startsWith('/generadores/') ? ' aria-current="true"' : ''}>Generadores</a></li>
${w.capitulos.length ? `<li><a href="${SECCION.ruta}"${ruta === SECCION.ruta ? ' aria-current="page"' : ruta.startsWith(SECCION.ruta) ? ' aria-current="true"' : ''}>${SECCION.nombre}</a></li>` : ''}
<li><a href="/#formacion">Formación</a></li>
<li><a href="/#contacto">Contacto</a></li>
</ul>
</nav>
${redesArriba(w)}
</header>`;

// La de la portada es más corta: tres apartados, las redes y el botón
const cabeceraInicio = (w) => `<header class="cabecera ancho" id="arriba">
<nav aria-label="Principal">
<ul>
<li><a href="#red">Proyectos</a></li>
<li><a href="#sobre-mi">Sobre mí</a></li>
<li><a href="#formacion">Formación</a></li>
</ul>
</nav>
${redesArriba(w)}
<a class="boton" href="#contacto">Pide tu web</a>
</header>`;

const aviso = () => `<section class="cookies" id="cookies" aria-label="Aviso de cookies" hidden>
<p><strong>¿Cuento tu visita?</strong> Uso las cookies de Google Analytics para saber qué se mira más. Si dices que no, no se cargan y la web funciona igual. <a href="/cookies/">Política de cookies</a></p>
<div class="cookies-botones"><button type="button" class="boton" data-cookies="no">Rechazar</button><button type="button" class="boton" data-cookies="si">Aceptar</button></div>
</section>`;

// Mis perfiles. Salen todos en el pie, todos menos el correo arriba, y los que
// llevan «detalle» también en Contacto. Las direcciones están en ajustes.js.
export const redes = (w) => [
  { id: 'correo', nombre: 'Correo', detalle: w.ajustes.correo, url: 'mailto:' + w.ajustes.correo },
  { id: 'github', nombre: 'GitHub', detalle: w.ajustes.github.split('/').pop(), url: w.ajustes.github },
  { id: 'linkedin', nombre: 'LinkedIn', detalle: w.ajustes.linkedin.split('/').pop(), url: w.ajustes.linkedin },
  { id: 'youtube', nombre: 'YouTube', url: w.ajustes.youtube },
  { id: 'instagram', nombre: 'Instagram', url: w.ajustes.instagram },
  { id: 'tiktok', nombre: 'TikTok', url: w.ajustes.tiktok },
].filter((r) => r.url);

const icono = (w, r) => `<li><a href="${esc(r.url)}"${r.id === 'correo' ? ' data-evento="correo"' : ' target="_blank" rel="noopener me" data-evento="red"'}>${w.logos[r.id]}<span class="oculto">${r.id === 'correo' ? 'Escribirme a ' + esc(r.detalle) : esc(r.nombre) + ' (se abre en otra pestaña)'}</span></a></li>`;

// En las páginas de dentro, el pie empieza con un panel de parcheo: un puerto encendido por proyecto
function pie(w, inicio) {
  const a = w.ajustes;
  const n = w.proyectos.length;
  const puertos = Math.ceil((n + 1) / 24) * 24;
  const casa = inicio ? '' : '/';
  const lista = (titulo, enlaces) => `<div><h2>${titulo}</h2><ul>${enlaces.map(([t, u]) => `<li><a href="${u}">${esc(t)}</a></li>`).join('')}</ul></div>`;
  return `<footer class="pie">
<div class="ancho">
${inicio ? '' : `<div class="parcheo" aria-hidden="true">${Array.from({ length: puertos }, (_, i) => `<i${i < n ? ' class="on"' : ''}></i>`).join('')}</div>
<p class="parcheo-texto">${n} proyectos conectados y ${puertos - n} puertos libres para los que vengan.</p>
`}<div class="pie-cuerpo">
<div class="pie-marca">
<p class="marca"><a href="${inicio ? '#arriba' : '/'}">${esc(a.nombre)}</a></p>
<p>Hago páginas web y estudio Sistemas y Redes en Valencia. Cuéntame qué necesitas.</p>
<ul class="pie-redes">${redes(w).map((r) => icono(w, r)).join('')}</ul>
</div>
<nav class="pie-enlaces" aria-label="Pie de página">
${lista('Proyectos', [...w.lineas.filter((l) => !l.centro).map((l) => [l.nombre, `/proyectos/#${l.id}`]), ['Todos los proyectos', '/proyectos/']])}
${lista('Ejercicios', [...w.generadores.map((g) => [g.titulo.replace(/^Ejercicios de (.)/, (_, l) => l.toUpperCase()), g.ruta]), ['Todos los ejercicios', '/generadores/']])}
${lista('Sobre Marcos', [...(w.capitulos.length ? [[SECCION.nombre, SECCION.ruta]] : []), ['Sobre mí', casa + '#sobre-mi'], ['Formación', casa + '#formacion'], ['Contacto', casa + '#contacto']])}
${lista('Legal', [['Aviso legal', '/aviso-legal/'], ['Privacidad', '/privacidad/'], ['Cookies', '/cookies/']])}
</nav>
</div>
<div class="pie-final">
<p>© ${w.anyo} ${esc(a.nombre)}</p>
<p>Actualizada el ${w.hoy}</p>
${a.googleAnalytics ? '<p class="solo-js"><button type="button" class="enlace" data-cookies="abrir">Cambiar mi elección de cookies</button></p>' : ''}
<p><a href="#arriba">Volver arriba</a></p>
</div>
</div>
</footer>`;
}
