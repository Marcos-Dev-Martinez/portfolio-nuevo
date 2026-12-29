// La página de cada generador de ejercicios. El texto está en
// contenido/generadores/, las casillas y botones en plantillas/generadores/ y
// la lógica en publico/js/gen-*.js.
import { esc, markdown } from '../herramientas/markdown.mjs';
import { pagina } from './base.mjs';

export function generador(w, g) {
  const url = w.ajustes.url;
  const ruta = g.ruta;
  const hermanos = w.generadores.map((x) => `<li><a href="${x.ruta}"${x === g ? ' aria-current="page"' : ''}>${esc(x.corto)}</a></li>`).join('');
  const cuerpo = `<div class="gen ancho" data-linea="generadores">
<nav class="gen-otros" aria-label="Generadores"><ul>${hermanos}</ul></nav>
<h1>${esc(g.titulo)}</h1>
<p class="entrada">${esc(g.entrada)}</p>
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
        { '@type': 'BreadcrumbList', itemListElement: [['Inicio', '/'], ['Proyectos', '/proyectos/'], [g.titulo, ruta]].map(([name, r], i) => ({ '@type': 'ListItem', position: i + 1, name, item: url + r })) },
      ],
    },
  });
}
