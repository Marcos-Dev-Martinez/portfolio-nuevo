import { esc, markdown } from '../herramientas/markdown.mjs';
import { pagina, enlaceFuera, flecha } from './base.mjs';
import { SECCION } from './blog.mjs';

const lista = (xs) => new Intl.ListFormat('es', { type: 'conjunction' }).format(xs);

export function proyecto(w, p) {
  const l = w.lineas.find((x) => x.id === p.linea);
  const n = l.proyectos.indexOf(p);
  const total = l.proyectos.length;
  const sig = w.proyectos[(w.proyectos.indexOf(p) + 1) % w.proyectos.length];
  let texto;
  try { texto = markdown(p.cuerpo, w.img); } catch (e) { throw new Error(`contenido/proyectos/${p.slug}.md: ${e.message}`); }

  const cuerpo = `<nav class="recorrido ancho" aria-label="${esc(l.nombre)}" data-linea="${l.id}">
<ol>${l.proyectos.map((x) => `<li><a href="/proyectos/${x.slug}/"${x === p ? ' aria-current="page"' : ''}><span class="oculto">${esc(x.titulo)}</span></a></li>`).join('')}</ol>
<p>${esc(l.nombre)}: puerto ${n + 1} de ${total}</p>
</nav>
<section class="presentacion ancho">
<div>
<h1>${esc(p.titulo)}</h1>
<p class="encorto"><strong>En corto:</strong> ${esc(p.encorto)}</p>
<p class="botones">${p.abrir ? `<a class="boton" href="#${texto.indice[0].id}">${esc(p.boton || 'Elegir')}</a>` : ''}${p.web ? enlaceFuera(p.web, p.boton, 'boton') : ''}${p.codigo ? enlaceFuera(p.codigo, 'Ver código', p.web ? 'boton hueco' : 'boton') : ''}</p>
</div>
<dl>
<div><dt>Qué es</dt><dd>${esc(p.tipo)}</dd></div>
<div><dt>Cómo</dt><dd>${esc(p.como || l.clase)}</dd></div>
<div><dt>Cuándo</dt><dd>${esc(p.fecha)}</dd></div>
<div><dt>Con qué</dt><dd>${esc(lista(p.con))}</dd></div>
</dl>
</section>
${p.imagen ? `<div class="captura" data-linea="${l.id}">${w.img(p.imagen, p.alt, '(min-width: 1050px) 976px, 92vw', { eager: true })}</div>` : ''}
<div class="detalle ancho">
<nav class="indice" aria-label="En esta página"><p>La explicación completa</p><ul>${texto.indice.map((t) => `<li><a href="#${t.id}">${esc(t.titulo)}</a></li>`).join('')}</ul></nav>
<article>
${texto.html}
</article>
</div>
<a class="siguiente" href="/proyectos/${sig.slug}/" data-linea="${sig.linea}"><span class="ancho"><span><span class="siguiente-aviso">Siguiente puerto</span> <span class="siguiente-nombre">${esc(sig.titulo)}</span></span>${flecha}</span></a>`;

  const url = w.ajustes.url;
  return pagina(w, {
    ruta: `/proyectos/${p.slug}/`, titulo: p.buscador || p.titulo, tituloCompartir: p.titulo, descripcion: p.descripcion || p.resumen, clase: 'proyecto', cuerpo, og: w.ogDe[p.slug],
    jsonld: url && {
      '@context': 'https://schema.org',
      '@graph': [
        { '@type': 'CreativeWork', name: p.titulo, description: p.descripcion || p.resumen, url: `${url}/proyectos/${p.slug}/`, image: url + w.ogDe[p.slug], inLanguage: 'es', keywords: p.con.join(', '), author: { '@type': 'Person', '@id': url + '/#marcos', name: w.ajustes.nombre, url: url + '/' } },
        { '@type': 'BreadcrumbList', itemListElement: [['Inicio', '/'], ['Proyectos', '/proyectos/'], [p.titulo, `/proyectos/${p.slug}/`]].map(([name, r], i) => ({ '@type': 'ListItem', position: i + 1, name, item: url + r })) },
      ],
    },
  });
}

export function indice(w) {
  const grupos = w.lineas.filter((l) => !l.centro);
  const cuerpo = `<section class="todos ancho">
<h1>Todos los proyectos</h1>
<p class="entrada">${w.proyectos.length} proyectos. Cada uno tiene su página: primero en corto y después la explicación completa.</p>
${grupos.map((l) => `<section id="${l.id}" data-linea="${l.id}">
<h2>${esc(l.nombre)}</h2>
<ul>${l.proyectos.map((p) => `<li><a href="/proyectos/${p.slug}/"><strong>${esc(p.titulo)}</strong><span>${esc(p.resumen)}</span><small>${esc(p.tipo)}</small></a></li>`).join('')}</ul>
</section>`).join('\n')}
</section>`;
  return pagina(w, { ruta: '/proyectos/', titulo: 'Proyectos: webs, apps, juegos y redes', clase: 'indice-proyectos', cuerpo, descripcion: `Los ${w.proyectos.length} proyectos de ${w.ajustes.nombre}, explicados uno a uno: webs, apps de iPhone, juegos y ejercicios de IPv4, VLSM, IPv6 y SQL.` });
}

// La clavija se queda a medio enchufar. Al ir a «Volver a la red» entra en el
// puerto y se enciende la luz: eso lo hace el CSS.
const DESENCHUFADO = `<svg class="desenchufado" viewBox="0 0 620 420" aria-hidden="true">
<text class="cifra" x="0" y="250">4</text><text class="cifra" x="620" y="250" text-anchor="end">4</text>
<rect class="puerto-marco" x="213" y="17" width="194" height="233" rx="30"/>
<path class="puerto-hueco" d="M243 47h134v150h-32v23h-70v-23h-32z"/>
<path class="puerto-pines" d="M262 47v34M278 47v34M294 47v34M310 47v34M326 47v34M342 47v34M358 47v34"/>
<circle class="puerto-luz" cx="388" cy="229" r="9"/>
<g class="clavija"><path class="cable" d="M310 350v14a40 40 0 0 1-40 40H-3000"/>
<path class="clavija-cuerpo" d="M266 268h88v78h-88z"/><path class="clavija-pines" d="M278 272v22M290 272v22M302 272v22M318 272v22M330 272v22M342 272v22"/><path class="clavija-funda" d="M284 342h52v26a8 8 0 0 1-8 8h-36a8 8 0 0 1-8-8z"/></g>
</svg>`;

export function noEncontrada(w) {
  const pistas = [
    ...w.proyectos.map((p) => [p.titulo, `/proyectos/${p.slug}/`, `${p.slug} ${p.titulo} ${p.corto || ''}`]),
    ...w.generadores.map((g) => [g.titulo, g.ruta, `${g.corto} ${g.titulo} generadores practicar`]),
    ...w.capitulos.filter((c) => !c.borrador).map((c) => [c.titulo, c.ruta, `${c.slug} ${c.titulo}`]),
    ...(w.capitulos.length ? [[SECCION.nombre, SECCION.ruta, 'blog por mi cuenta capitulos articulos']] : []),
    ['Todos los proyectos', '/proyectos/', 'proyecto portfolio trabajos webs'],
    ['Ejercicios de redes y SQL', '/generadores/', 'generadores generador ejercicios practicar redes'],
    ['Formación', '/#formacion', 'formacion estudios certificados cursos'],
    ['Sobre mí', '/#sobre-mi', 'sobre marcos quien curriculum about'],
    ['Contacto', '/#contacto', 'contacto contactar correo email formulario contact'],
    ['Privacidad', '/privacidad/', 'privacidad politica datos'],
    ['Aviso legal', '/aviso-legal/', 'aviso legal'],
    ['Cookies', '/cookies/', 'cookies galletas'],
  ];
  return pagina(w, {
    ruta: '/404.html', titulo: 'Página no encontrada', noindex: true, clase: 'perdida', descripcion: 'Esta página no existe.', guiones: ['perdida'],
    cuerpo: `<section class="error"><div class="ancho">
${DESENCHUFADO}
<div class="error-texto"><h1>Aquí no hay nada conectado</h1>
<p class="entrada">Error 404. La dirección está mal escrita o la página ha cambiado de sitio.</p>
<nav id="pistas" aria-label="Páginas parecidas" hidden><p>¿Buscabas esto?</p><ul>${pistas.map(([t, u, c]) => `<li data-claves="${esc(c)}"><a href="${u}">${esc(t)}</a></li>`).join('')}</ul></nav>
<p class="botones"><a class="boton" href="/">Volver a la red</a><a class="boton hueco" href="/proyectos/">Ver todos los proyectos</a></p></div>
<div class="ping"><p><span aria-hidden="true">C:\\&gt; </span>ping <span id="ping-ruta">esta-pagina</span></p><p>Host de destino inaccesible.</p><p>Paquetes: enviados = 4, recibidos = 0, perdidos = 4</p></div>
</div></section>`,
  });
}
