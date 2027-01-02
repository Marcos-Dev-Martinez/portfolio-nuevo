// «Por mi cuenta», el blog de la web: la portada, cada capítulo y la lista que sale en la portada de la
// web. Los textos están en contenido/blog/, uno por capítulo. Mientras no haya
// ninguno publicado, el blog no aparece por ningún lado.
import { esc, markdown } from '../herramientas/markdown.mjs';
import { pagina, flecha } from './base.mjs';

export const SECCION = { nombre: 'Por mi cuenta', ruta: '/por-mi-cuenta/' };
const ENTRADA = 'Lo que me va pasando mientras aprendo redes, hago webs y trabajo con IA. Por capítulos, y con lo que salió mal también.';

const numero = (c) => `${esc(c.tema.nombre)}, capítulo ${c.n}`;

// Los capítulos, cada uno en su puerto y con el color de su tema
export const listaCapitulos = (w, lista, nivel = 2) => `<ul class="capitulos">
${lista.map((c) => `<li data-linea="${c.tema.linea}"><a href="${c.ruta}"><span class="jack" aria-hidden="true"></span><span class="capitulo-texto"><h${nivel}>${esc(c.titulo)}</h${nivel}><span>${esc(c.resumen)}</span></span><small>${numero(c)}</small></a></li>`).join('\n')}
</ul>`;

// ── El dibujo de cada capítulo (visual: en su archivo) ──
// «bits 192.168.10.77/26»: la dirección, en 32 interruptores
function bits(dato) {
  const [, ip, prefijo] = dato.match(/^([\d.]+)\/(\d+)$/);
  const p = Number(prefijo);
  return `<div class="dibujo dibujo-bits" role="img" aria-label="La dirección ${ip} en 32 interruptores: los ${p} primeros son la red y los ${32 - p} últimos, el equipo">
${ip.split('.').map((n, i) => `<div class="fila-bits"><strong>${n}</strong>${Number(n).toString(2).padStart(8, '0').split('').map((d, j) => `<i class="${d === '1' ? 'uno ' : ''}${i * 8 + j < p ? 'de-red' : 'de-equipo'}"></i>`).join('')}</div>`).join('\n')}
<p><span class="de-red">Blanco: la red</span><span class="de-equipo">Naranja: el equipo</span></p>
</div>`;
}
// «opiniones»: lo más corto del bloque :::opiniones. Solo sale en la portada del
// blog, porque en el capítulo ya está el bloque entero
const opiniones = (c) => `<ul class="dibujo dibujo-opiniones">${c.opiniones.map(([dije, dijo]) => `<li><span>${esc(dije)}</span><strong>${esc(dijo)}</strong></li>`).join('')}</ul>`;
// «marcador Claude 10841 | Marcos 4258»: el resultado de una partida, con una luz por cada mil puntos
function marcador(dato) {
  const filas = dato.split('|').map((f) => f.trim().match(/^(.*) (\d+)$/).slice(1));
  const luces = Math.ceil(Math.max(...filas.map(([, n]) => Number(n))) / 1000);
  return `<div class="dibujo dibujo-marcador">
<ol>${filas.map(([quien, n]) => `<li><span>${esc(quien)}</span><strong>${Number(n).toLocaleString('es-ES', { useGrouping: 'always' })}</strong><span class="luces" aria-hidden="true">${Array.from({ length: luces }, (_, i) => `<i${i < Math.round(n / 1000) ? ' class="uno"' : ''}></i>`).join('')}</span></li>`).join('')}</ol>
<p aria-hidden="true">Cada luz, mil puntos</p>
</div>`;
}
const dibujo = (c) => (c.visual?.startsWith('bits ') ? bits(c.visual.slice(5).trim()) : c.visual?.startsWith('marcador ') ? marcador(c.visual.slice(9)) : c.visual === 'opiniones' ? opiniones(c) : '');

const migas = (url, camino) => ({ '@type': 'BreadcrumbList', itemListElement: camino.map(([name, r], i) => ({ '@type': 'ListItem', position: i + 1, name, item: url + r })) });
const autor = (w) => ({ '@type': 'Person', '@id': w.ajustes.url + '/#marcos', name: w.ajustes.nombre, url: w.ajustes.url + '/' });

export function indiceBlog(w) {
  const url = w.ajustes.url;
  const [ultimo, ...antes] = w.capitulos;
  const cuerpo = `<section class="blog-saludo ancho">
<h1>${SECCION.nombre}</h1>
<p>${ENTRADA}</p>
</section>
<section class="ultimo" data-linea="${ultimo.tema.linea}" aria-labelledby="ultimo">
<div class="ancho">
<div class="ultimo-texto">
<p>${numero(ultimo)}</p>
<h2 id="ultimo">${esc(ultimo.titulo)}</h2>
<p class="ultimo-resumen">${esc(ultimo.resumen)}</p>
<p class="botones"><a class="boton claro" href="${ultimo.ruta}">Leer el capítulo</a></p>
</div>
${dibujo(ultimo)}
</div>
</section>
${antes.length ? `<section class="anteriores ancho">
<h2>Capítulos anteriores</h2>
${listaCapitulos(w, antes, 3)}
</section>` : ''}`;
  return pagina(w, {
    ruta: SECCION.ruta, titulo: `${SECCION.nombre}: redes, webs e IA por capítulos`, tituloCompartir: SECCION.nombre, clase: 'blog', cuerpo,
    descripcion: 'Lo que Marcos Martínez, estudiante de SMR en Valencia, va aprendiendo por su cuenta de redes, webs e IA. Por capítulos y con lo que salió mal también.',
    jsonld: url && {
      '@context': 'https://schema.org',
      '@graph': [
        { '@type': 'Blog', '@id': url + SECCION.ruta + '#blog', name: `${SECCION.nombre}, de ${w.ajustes.nombre}`, url: url + SECCION.ruta, inLanguage: 'es', author: autor(w), blogPost: w.capitulos.map((c) => ({ '@type': 'BlogPosting', headline: c.titulo, url: url + c.ruta, datePublished: c.fecha })) },
        migas(url, [['Inicio', '/'], [SECCION.nombre, SECCION.ruta]]),
      ],
    },
  });
}

export function capitulo(w, c) {
  const url = w.ajustes.url;
  const enOrden = [...w.capitulos].reverse();
  const sig = enOrden[c.n] || enOrden[c.n - 2];
  let texto;
  try { texto = markdown(c.cuerpo, w.img); } catch (e) { throw new Error(`contenido/blog/${c.slug}.md: ${e.message}`); }

  const cuerpo = `<nav class="recorrido ancho" aria-label="Capítulos" data-linea="${c.tema.linea}">
${enOrden.length > 1 ? `<ol>${enOrden.map((x) => `<li><a href="${x.ruta}"${x === c ? ' aria-current="page"' : ''}><span class="oculto">${esc(x.titulo)}</span></a></li>`).join('')}</ol>` : ''}
<p><a href="${SECCION.ruta}">${SECCION.nombre}</a>: capítulo ${c.n} de ${enOrden.length}${c.borrador ? '. Borrador: solo lo ves tú' : ''}</p>
</nav>
<section class="presentacion ancho">
<div>
<h1>${esc(c.titulo)}</h1>
<p class="encorto"><strong>En corto:</strong> ${esc(c.encorto)}</p>
</div>
<dl>
<div><dt>Tema</dt><dd>${esc(c.tema.nombre)}</dd></div>
<div><dt>Fecha</dt><dd><time datetime="${c.fecha}">${c.fechaTexto}</time></dd></div>
<div><dt>Para</dt><dd>${esc(c.para)}</dd></div>
</dl>
</section>
${c.visual && c.visual !== 'opiniones' ? `<div class="banda" data-linea="${c.tema.linea}"><div class="ancho">${dibujo(c)}</div></div>` : ''}
<div class="detalle leer ancho">
<article>
${texto.html}
</article>
</div>
${sig ? `<a class="siguiente" href="${sig.ruta}" data-linea="${sig.tema.linea}"><span class="ancho"><span><span class="siguiente-aviso">Capítulo ${sig.n > c.n ? 'siguiente' : 'anterior'}, sobre ${esc(sig.tema.nombre)}</span> <span class="siguiente-nombre">${esc(sig.titulo)}</span></span>${flecha}</span></a>`
    : `<a class="siguiente" href="/#red" data-linea="webs"><span class="ancho"><span><span class="siguiente-aviso">Mis proyectos</span> <span class="siguiente-nombre">Volver a la red</span></span>${flecha}</span></a>`}`;

  return pagina(w, {
    ruta: c.ruta, titulo: c.buscador || c.titulo, tituloCompartir: c.titulo, descripcion: c.descripcion, clase: 'capitulo', cuerpo, og: c.og, noindex: !!c.borrador, tipoOg: 'article',
    jsonld: url && {
      '@context': 'https://schema.org',
      '@graph': [
        { '@type': 'BlogPosting', headline: c.titulo, description: c.descripcion, url: url + c.ruta, mainEntityOfPage: url + c.ruta, image: url + c.og, inLanguage: 'es', datePublished: c.fecha, dateModified: c.cambiado || c.fecha, articleSection: c.tema.nombre, author: autor(w), publisher: autor(w), isPartOf: { '@id': url + SECCION.ruta + '#blog' } },
        migas(url, [['Inicio', '/'], [SECCION.nombre, SECCION.ruta], [c.titulo, c.ruta]]),
      ],
    },
  });
}
