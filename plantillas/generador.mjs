// La página de cada generador de ejercicios. El texto está en
// contenido/generadores/, las casillas y botones en plantillas/generadores/ y
// la lógica en publico/js/gen-*.js.
import { esc, markdown } from '../herramientas/markdown.mjs';
import { pagina } from './base.mjs';

// El menú de arriba, con los cinco
export const hermanos = (w, este, actual = 'page') => `<nav class="gen-otros" aria-label="Generadores"><ul>${w.generadores.map((x) => `<li><a href="${x.ruta}"${x === este ? ` aria-current="${actual}"` : ''}>${esc(x.corto)}</a></li>`).join('')}</ul></nav>`;

export function generador(w, g) {
  const url = w.ajustes.url;
  const ruta = g.ruta;
  const cuerpo = `<div class="gen ancho" data-linea="generadores">
${hermanos(w, g)}
<h1>${esc(g.titulo)}</h1>
<p class="entrada">${esc(g.entrada)}</p>
${g.resueltos ? `<p class="en-papel"><a href="${g.resueltos.ruta}">${g.resueltos.ejercicios.length} ejercicios ya resueltos, con PDF para imprimir</a></p>` : ''}
<noscript><p class="fb">Este generador necesita JavaScript para funcionar. Actívalo en tu navegador y vuelve a cargar la página.</p></noscript>
<div class="solo-js herramienta">
${g.html.replace('{{SQLITE}}', w.sqlite)}
</div>
</div>
<div class="gen-texto" data-linea="generadores"><article class="ancho">
${markdown(g.cuerpo, w.img).html}
<p class="gen-mas"><a href="/proyectos/${g.proyecto}/">Cómo es este generador y quién hizo qué</a></p>
</article></div>`;

  return pagina(w, {
    ruta, titulo: g.buscador, tituloCompartir: g.titulo, descripcion: g.descripcion, clase: 'generador', cuerpo, og: w.ogDe[g.proyecto],
    guiones: ['gen-' + g.id], estilos: [w.cssGeneradores],
    jsonld: url && {
      '@context': 'https://schema.org',
      '@graph': [
        { '@type': ['WebApplication', 'LearningResource'], name: g.titulo, description: g.descripcion, url: url + ruta, image: url + w.ogDe[g.proyecto], inLanguage: 'es', applicationCategory: 'EducationalApplication', operatingSystem: 'Cualquiera con navegador', isAccessibleForFree: true, learningResourceType: 'Ejercicios con solución', author: { '@type': 'Person', '@id': url + '/#marcos', name: w.ajustes.nombre, url: url + '/' } },
        { '@type': 'BreadcrumbList', itemListElement: [['Inicio', '/'], ['Ejercicios', '/generadores/'], [g.titulo, ruta]].map(([name, r], i) => ({ '@type': 'ListItem', position: i + 1, name, item: url + r })) },
      ],
    },
  });
}

// La página que los reúne todos: /generadores/
export function indiceGeneradores(w) {
  const url = w.ajustes.url;
  const titulo = 'Ejercicios de redes y SQL';
  const descripcion = 'Ejercicios de redes y SQL gratis, al azar y con la solución explicada: IPv4 y subnetting, VLSM, averías, IPv6 y consultas. Para SMR, ASIR y CCNA.';
  const de = (id) => w.generadores.find((g) => g.id === id);
  const enlace = (id, texto) => (de(id) ? `<a href="${de(id).ruta}">${texto}</a>` : texto);
  const cuerpo = `<section class="todos ancho">
<h1>${titulo}</h1>
<p class="entrada">Se corrigen al momento y la solución explica cada paso. Son gratis y no hay que registrarse.</p>
<section data-linea="generadores">
<h2>Elige qué practicar</h2>
<ul>${w.generadores.map((g) => `<li><a href="${g.ruta}"><strong>${esc(g.titulo)}</strong><span>${esc(g.entrada)}</span></a></li>${g.resueltos ? `<li><a href="${g.resueltos.ruta}"><strong>${esc(g.resueltos.titulo)}</strong><span>${esc(g.resueltos.entrada)}</span></a></li>` : ''}`).join('')}</ul>
</section>
</section>
<div class="gen-texto" data-linea="generadores"><article class="ancho">
<h2>Por dónde empezar</h2>
<ol>
<li><strong>${enlace('ipv4', 'IPv4 y subnetting')}.</strong> Es la base: sin sacar la red y la máscara de una IP, lo demás no sale.</li>
<li><strong>${enlace('vlsm', 'VLSM')}.</strong> Lo mismo, pero con subredes de distinto tamaño dentro de una red.</li>
<li><strong>${enlace('averias', 'Averías de red')}.</strong> Para usar lo anterior: algo no funciona y hay que encontrar el motivo.</li>
<li><strong>${enlace('ipv6', 'IPv6')}.</strong> Va aparte. Hace falta manejarse un poco con el hexadecimal.</li>
<li><strong>${enlace('sql', 'SQL')}.</strong> No es de redes, pero también cae en el ciclo.</li>
</ol>
<h2>Para quién son</h2>
<p>Van con lo que se da en 1.º de Sistemas Microinformáticos y Redes (SMR), que es lo que estudio. También valen para ASIR y para quien empieza con el CCNA.</p>
<h2>De dónde salen</h2>
<p>Los ejercicios de clase me parecían pocos, así que le pedí más a Claude. En <a href="/proyectos/#generadores">la ficha de cada uno</a> cuento cómo es y quién hizo qué.</p>
</article></div>`;
  return pagina(w, {
    ruta: '/generadores/', titulo: 'Ejercicios de redes y SQL con solución', tituloCompartir: titulo, descripcion, clase: 'indice-proyectos indice-generadores', cuerpo, estilos: [w.cssGeneradores],
    jsonld: url && {
      '@context': 'https://schema.org',
      '@graph': [
        { '@type': 'CollectionPage', name: titulo, description: descripcion, url: url + '/generadores/', inLanguage: 'es', author: { '@type': 'Person', '@id': url + '/#marcos', name: w.ajustes.nombre, url: url + '/' }, mainEntity: { '@type': 'ItemList', itemListElement: w.generadores.flatMap((g) => [g, ...(g.resueltos ? [g.resueltos] : [])]).map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: x.titulo, url: url + x.ruta })) } },
        { '@type': 'BreadcrumbList', itemListElement: [['Inicio', '/'], ['Ejercicios', '/generadores/']].map(([name, r], i) => ({ '@type': 'ListItem', position: i + 1, name, item: url + r })) },
      ],
    },
  });
}
