// Los ejercicios resueltos de un generador: /generadores/vlsm/resueltos/
// Los enunciados están en contenido/resueltos/ y las soluciones las calcula
// herramientas/vlsm.mjs. El PDF es el de plantillas/resueltos-pdf.mjs.
import { esc, markdown, slug } from '../herramientas/markdown.mjs';
import { pasos, resumen, tamanos, mil } from '../herramientas/vlsm.mjs';
import { pagina } from './base.mjs';
import { hermanos } from './generador.mjs';

const tabla = (titulo, cabeza, filas) => `<div class="tabla" role="region" aria-label="${esc(titulo)}" tabindex="0"><table><thead><tr>${cabeza.map((c) => `<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>${filas.map(([c, ...r]) => `<tr><th scope="row">${c}</th>${r.map((x) => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const punto = (s) => `<i class="dot ${s.color}"></i>`;
// El reparto, a escala. Sin estilos dentro: la seguridad de la web no los deja
const barra = (e) => `<svg class="reparto-fijo" viewBox="0 0 ${e.total} 10" preserveAspectRatio="none" aria-hidden="true">${e.orden.map((s) => `<rect class="${s.color}" x="${s.desde - e.base}" width="${s.bloque}" height="10"/>`).join('')}</svg>`;

const ejercicio = (e, n) => `<article class="resuelto" id="ejercicio-${n}">
<h3>${n}. ${esc(e.titulo)}</h3>
<p class="big">${e.red}</p>
<ul class="pide">${e.subredes.map((s) => `<li>${punto(s)}<b>${esc(s.nombre)}</b> <span>${esc(s.detalle || (s.enlace ? '2 direcciones' : `${s.equipos} equipos`))}</span></li>`).join('')}</ul>
<details><summary>Ver la solución<span class="oculto"> del ejercicio ${n}</span></summary>
<ol class="steps">${pasos(e).map(([k, v]) => `<li><strong>${esc(k)}:</strong> ${esc(v)}</li>`).join('')}</ol>
${e.cabe ? barra(e) + tabla(`Solución del ejercicio ${n}`, ['Subred', 'Equipos', 'Red', 'Máscara', 'Primer equipo', 'Último equipo', 'Broadcast'], e.orden.map((s) => [punto(s) + esc(s.nombre), s.equipos, `${s.red}/${s.prefijo}`, s.mascara, s.primero, s.ultimo, s.broadcast])) : ''}
<p class="queda">${esc(resumen(e))}</p>
${e.nota ? `<p>${esc(e.nota)}</p>` : ''}
</details>
</article>`;

export function resueltos(w, r) {
  const url = w.ajustes.url, g = r.generador;
  let n = 0;
  const cuerpo = markdown(r.cuerpo, w.img, { vlsm: () => ejercicio(r.ejercicios[n], ++n) });
  const html = `<div class="gen ancho" data-linea="generadores">
${hermanos(w, g, 'true')}
<h1>${esc(r.titulo)}</h1>
<p class="entrada">${esc(r.entrada)}</p>
<p class="botones"><a class="boton" href="${r.pdf}" download data-evento="pdf">Descargar en PDF</a><a class="boton hueco" href="${g.ruta}">Practicar con otros al azar</a></p>
<nav class="ir-a" aria-label="Ir a un ejercicio"><ol>${r.ejercicios.map((e, i) => `<li><a href="#ejercicio-${i + 1}"><span class="oculto">Ejercicio </span>${i + 1}</a></li>`).join('')}</ol></nav>
<div class="resueltos">
${cuerpo.html}
</div>
</div>
<div class="gen-texto" data-linea="generadores"><article class="ancho">
<h2 id="tamanos">Qué bloque hace falta</h2>
<p>Busca el primero en el que quepan tus equipos. La columna de equipos ya tiene quitados los dos que no se pueden usar: la red y el broadcast.</p>
${tabla('Tamaños de bloque', ['Prefijo', 'Máscara', 'Direcciones', 'Equipos'], tamanos.map((t) => [`/${t.prefijo}`, t.mascara, mil(t.bloque), mil(t.equipos)]))}
<h2 id="dudas">Si no te sale igual</h2>
<ul>
<li><strong>Dos subredes con el mismo bloque.</strong> Da igual cuál pongas antes. Si solo has cambiado esas dos de sitio, también está bien.</li>
<li><strong>Equipos.</strong> El número ya cuenta todo lo que lleva IP, también el router.</li>
<li><strong>El método.</strong> Está explicado, con un ejemplo, <a href="${g.ruta}#${slug('Cómo se resuelve un VLSM')}">debajo del generador</a>.</li>
</ul>
<h2 id="de-donde-salen">De dónde salen</h2>
<p>Le pedí a Claude unos ejercicios para hacer en papel, de menos a más. Las soluciones no están escritas a mano: las calcula la web al publicarse, igual que en el generador.</p>
<p class="gen-mas"><a href="/proyectos/${g.proyecto}/">Cómo es el generador y quién hizo qué</a></p>
</article></div>`;

  return pagina(w, {
    ruta: r.ruta, titulo: r.buscador, tituloCompartir: r.titulo, descripcion: r.descripcion, clase: 'generador', cuerpo: html, og: w.ogDe[g.proyecto], estilos: [w.cssGeneradores],
    jsonld: url && {
      '@context': 'https://schema.org',
      '@graph': [
        { '@type': 'LearningResource', name: r.titulo, description: r.descripcion, url: url + r.ruta, image: url + w.ogDe[g.proyecto], inLanguage: 'es', isAccessibleForFree: true, learningResourceType: 'Ejercicios con solución', ...(r.cambiado ? { dateModified: r.cambiado } : {}), encoding: { '@type': 'MediaObject', contentUrl: url + r.pdf, encodingFormat: 'application/pdf' }, author: { '@type': 'Person', '@id': url + '/#marcos', name: w.ajustes.nombre, url: url + '/' } },
        { '@type': 'BreadcrumbList', itemListElement: [['Inicio', '/'], ['Ejercicios', '/generadores/'], [g.titulo, g.ruta], ['Resueltos', r.ruta]].map(([name, x], i) => ({ '@type': 'ListItem', position: i + 1, name, item: url + x })) },
      ],
    },
  });
}
