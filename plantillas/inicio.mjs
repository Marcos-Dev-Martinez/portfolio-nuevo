import { esc } from '../herramientas/markdown.mjs';
import { pagina, enlaceFuera, fuera, redes } from './base.mjs';
import { listaCapitulos, SECCION } from './blog.mjs';

// La ficha que sale al pulsar un puerto: en el ordenador, en la pantalla del
// switch, así que tiene que ser corta. Se escribe una por puerto dentro de un
// <template>: el navegador no carga sus fotos hasta que se elige.
const sinFoto = (nombre) => `<div class="pantalla sin-foto" aria-hidden="true"><span>${esc(nombre)}</span></div>`;

const fichaProyecto = (w, p, eager) => `<div class="ficha-cuerpo ancho">
${p.imagen ? `<div class="pantalla">${w.img(p.imagen, p.alt, '(min-width: 1180px) 262px, (min-width: 720px) 58vw, 92vw', { eager })}</div>` : sinFoto(p.abrir ? p.abrir.map((x) => x.nombre).join(' ') : p.titulo)}
<div class="ficha-texto">
<p class="ficha-tipo">${esc(p.tipo)}${p.linea === 'webs' ? '' : ', hecho con IA'}</p>
<h2>${esc(p.titulo)}</h2>
<p class="ficha-resumen">${esc(p.resumen)}</p>
<p class="botones"><a class="boton claro" href="/proyectos/${p.slug}/">Ver cómo es<span class="oculto"> ${esc(p.titulo)}</span></a>${p.web ? enlaceFuera(p.web, p.boton, 'boton hueco') : p.codigo ? enlaceFuera(p.codigo, 'Ver código', 'boton hueco') : ''}${(p.abrir || []).map((x) => enlaceFuera(x.url, x.nombre, 'boton hueco')).join('')}</p>
</div>
</div>`;

const fichaCurso = (c) => `<div class="ficha-cuerpo ancho">
${sinFoto(c.nombre)}
<div class="ficha-texto">
<p class="ficha-tipo">${esc(c.centro)}</p>
<h2>${esc(c.nombre)}</h2>
<p class="ficha-resumen">${esc(c.detalle)} ${esc(c.fecha)}${/\.$/.test(c.fecha) ? '' : '.'}${c.caducaTexto ? ` Válido hasta el ${c.caducaTexto}.` : ''}</p>
<p class="botones"><a class="boton claro" href="#formacion">Toda la formación</a>${c.enlace ? enlaceFuera(c.enlace, 'Certificado', 'boton hueco') : ''}</p>
</div>
</div>`;

const conector = '<span class="jack" aria-hidden="true"></span>';

// Quién soy, escrito para los buscadores y las IA. Sale todo de contenido/ y de
// ajustes.js, así que siempre dice lo mismo que la página.
function persona({ ajustes: a, sobre, formacion, foto, fechaIso }) {
  const estudio = formacion.find((c) => c.encurso);
  const [centro, pueblo] = (estudio?.centro || '').split(',').map((t) => t.trim());
  const imagen = foto && foto.match(/\ssrc="([^"]+)"/)?.[1];
  return {
    '@type': 'Person', '@id': a.url + '/#marcos',
    name: a.nombre, alternateName: a.github.split('/').pop(), url: a.url + '/',
    ...(imagen && { image: a.url + imagen }),
    description: a.textoGoogle, jobTitle: a.oficio,
    address: { '@type': 'PostalAddress', addressLocality: 'Valencia', addressCountry: 'ES' },
    ...(estudio && { affiliation: { '@type': 'EducationalOrganization', name: centro, ...(pueblo && { address: { '@type': 'PostalAddress', addressLocality: pueblo, addressCountry: 'ES' } }) } }),
    hasCredential: formacion.filter((c) => c.enlace && !(c.caduca && c.caduca < fechaIso)).map((c) => ({ '@type': 'EducationalOccupationalCredential', name: c.nombre, url: c.enlace, recognizedBy: { '@type': 'Organization', name: c.centro } })),
    knowsAbout: sobre.conocimientos.flatMap(([, x]) => x),
    knowsLanguage: sobre.idiomas,
    sameAs: [...redes({ ajustes: a }).filter((r) => r.id !== 'correo').map((r) => r.url), ...a.perfiles],
  };
}

export function inicio(w) {
  const { ajustes: a, lineas, mapa, formacion } = w;
  const destacado = w.proyectos.find((p) => p.slug === a.destacado) || w.proyectos[0];
  const camino = Object.fromEntries(mapa.puertos.map((p) => [p.id, p.camino]));
  const ficha = (p) => (p.curso ? fichaCurso(p.curso) : fichaProyecto(w, p.proyecto));

  const grupos = lineas.map((l) => `<div class="linea"${l.id === 'generadores' ? ' id="generadores"' : ''} data-linea="${l.id}"${l.id === destacado.linea ? ' data-activa' : ''}>
<h3 class="rotulo r-${l.id}">${esc(l.nombre)}</h3>
<ul>
${l.puertos.map((p) => `<li class="${p.id}" data-camino="${camino[p.id]}"><a class="puerto" href="${p.href}" data-id="${p.id}"${p.id === 'p-' + destacado.slug ? ' data-elegido' : ''}>${conector}<span class="puerto-nombre">${esc(p.nombre)}</span></a><template>${ficha(p)}</template></li>`).join('\n')}
</ul>
</div>`).join('\n');

  const bits = [0, 1, 2, 3].map((o) => `<span class="octeto">${Array.from({ length: 8 }, (_, b) => `<span class="bit${o * 8 + b < 26 ? ' red' : ''}" data-bit="${o * 8 + b + 1}"></span>`).join('')}</span>`).join('');

  const cuerpo = `<section class="saludo ancho">
<h1>${esc(a.nombre)}</h1>
<p>Este es mi portfolio. Soy desarrollador web, estudio Sistemas y Redes (SMR) en Valencia y busco prácticas. <a href="#contacto">Escríbeme</a></p>
</section>

<section class="red" id="red" aria-labelledby="red-titulo">
<h2 class="oculto" id="red-titulo">Proyectos y formación</h2>
<p class="guia ancho">Esta es mi red. <span class="solo-js">Pulsa un puerto y mira qué hay conectado.</span><span class="sin-js">Entra en un puerto y mira qué hay conectado.</span></p>
<div class="pestanas ancho" role="group" aria-label="Elige un cable">${lineas.filter((l) => !l.centro).concat(lineas.filter((l) => l.centro)).map((l) => `<button type="button" data-ver="${l.id}" data-linea="${l.id}" aria-pressed="${l.id === destacado.linea}">${esc(l.corto)}</button>`).join('')}</div>
<div class="tablero">
<div class="mapa">
<svg class="cables" viewBox="0 0 ${mapa.ancho} ${mapa.alto}" aria-hidden="true">
${mapa.cables.map((c) => `<path class="cable" data-linea="${c.linea}" d="${c.d}"/>`).join('')}
${mapa.cables.map((c) => `<path class="brillo" d="${c.d}"/>`).join('')}
<g class="paquete"><rect x="-17" y="-11" width="34" height="22" rx="6"/></g>
</svg>
<div class="switch"><p><strong>Marcos</strong> Webs, apps y redes. 1.º de SMR</p><span class="leds" aria-hidden="true">${lineas.map((l) => `<i data-linea="${l.id}"></i>`).join('')}</span></div>
${grupos}
${mapa.rotulos.filter((r) => r.sigue).map((r) => `<p class="rotulo sigue ${r.clase}" data-linea="${r.linea}" aria-hidden="true">${esc(r.nombre)} (sigue)</p>`).join('\n')}
</div>
<div class="ficha" id="ficha" data-linea="${destacado.linea}">${fichaProyecto(w, destacado, true)}</div>
</div>
<p class="oculto" id="anuncio" role="status"></p>
</section>

<section class="sobre" id="sobre-mi">
<div class="ancho">
<div class="sobre-arriba${w.foto ? ' con-foto' : ''}">
<h2>Sobre mí</h2>
${w.foto ? `<figure class="sobre-foto">${w.foto}</figure>
` : ''}<div class="sobre-texto">${w.sobre.parrafos.map((p) => `<p>${esc(p)}</p>`).join('')}</div>
<div class="sobre-datos">
<dl>${w.sobre.datos.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v).replace(/\d{4}-\d{4}/g, '<span class="junto">$&</span>')}</dd></div>`).join('')}</dl>
<p class="botones"><a class="boton" href="/cv-marcos-martinez.pdf" download data-evento="cv">Descargar mi CV (PDF)</a></p>
</div>
</div>
<h3>Con qué trabajo</h3>
<dl class="sabe">${w.sobre.conocimientos.map(([k, v]) => `<div><dt>${esc(k)}</dt>${v.map((x) => `<dd>${esc(x)}</dd>`).join('')}</div>`).join('')}</dl>
</div>
</section>

<section class="mascara" id="mascara">
<div class="ancho">
<h2>Una máscara son 32 interruptores</h2>
<p class="entrada">A la izquierda queda la red y a la derecha, los equipos.<span class="solo-js"> Toca cualquiera o mueve el control.</span></p>
<div class="bits" aria-hidden="true">${bits}</div>
<p class="deslizador solo-js"><label for="prefijo">Bits de red</label><input type="range" id="prefijo" min="1" max="30" value="26"></p>
<p class="resultado"><span id="m-prefijo">/26</span> <span id="m-mascara">255.255.255.192</span> <span id="m-equipos">62 equipos</span></p>
<p class="mascara-seguir">Los ejercicios de clase me parecían pocos, así que le pedí más a Claude. <a class="boton" href="${w.generadores[0].ruta}">Practicar con ejercicios</a> <a class="boton hueco" href="/generadores/">Ver todos los generadores</a></p>
</div>
</section>

${w.capitulos.length ? `<section class="del-blog" id="por-mi-cuenta">
<div class="ancho">
<div class="gens-titulo"><h2>${SECCION.nombre}</h2><p><a href="${SECCION.ruta}">Todos los capítulos</a></p></div>
${listaCapitulos(w, w.capitulos.slice(0, 3), 3)}
</div>
</section>

` : ''}<section class="formacion" id="formacion" data-linea="formacion">
<div class="ancho">
<h2>Formación que se puede comprobar</h2>
<ol>
${formacion.map((c) => `<li${c.encurso ? ' class="encurso"' : ''}><p class="curso-fecha">${esc(c.fecha)}</p><h3>${esc(c.nombre)}</h3><p>${esc(c.centro)}</p>${c.caducaTexto ? `<p>Válido hasta el ${c.caducaTexto}</p>` : ''}${c.enlace ? `<p><a href="${esc(c.enlace)}" target="_blank" rel="noopener" data-evento="certificado">Comprobar<span class="oculto"> ${esc(c.nombre)}</span>${fuera}</a></p>` : ''}</li>`).join('\n')}
</ol>
</div>
</section>

<section class="contacto" id="contacto">
<div class="ancho">
<div class="contacto-texto">
<h2>¿Conectamos?</h2>
<p>Estoy abierto a prácticas y a colaboraciones. Escríbeme y te contesto yo.</p>
<ul class="vias">
${redes(w).filter((r) => r.detalle).map((r) => `<li><a href="${esc(r.url)}"${r.id === 'correo' ? ' data-evento="correo"' : ' target="_blank" rel="noopener me"'}><span class="via-logo">${w.logos[r.id]}</span><span><strong>${r.nombre}</strong> <span class="via-detalle">${esc(r.detalle)}</span></span>${r.id === 'correo' ? '' : fuera}</a></li>`).join('\n')}
</ul>
</div>
<form id="formulario" action="${esc(a.formulario)}" method="post" aria-label="Formulario de contacto">
<input type="hidden" name="_subject" value="Nuevo mensaje desde el portfolio">
<p class="trampa" aria-hidden="true"><label for="web2">No rellenes esto</label><input type="text" id="web2" name="_gotcha" tabindex="-1" autocomplete="off"></p>
<fieldset class="motivos" id="motivo" role="radiogroup" aria-labelledby="motivo-titulo">
<legend id="motivo-titulo">¿Por qué me escribes?</legend>
<div class="motivos-lista">
${a.motivos.map((m) => `<label class="motivo"><input type="radio" name="motivo" value="${esc(m.texto)}" required data-pista="${esc(m.pista || '')}"${m.mensaje ? ' data-mensaje' : ''}><span>${esc(m.texto)}</span></label>`).join('\n')}
</div>
</fieldset>
<p class="campo"><label for="nombre">Nombre</label><input type="text" id="nombre" name="nombre" required autocomplete="name"></p>
<p class="campo"><label for="correo">Correo</label><input type="email" id="correo" name="email" required autocomplete="email"></p>
<p class="campo"><label for="mensaje">¿Me cuentas algo más? <span class="opcional">(opcional)</span></label><span class="pista" id="pista" hidden></span><textarea id="mensaje" name="mensaje" rows="3"></textarea></p>
<p class="casilla"><input type="checkbox" id="acepto" name="acepto" value="sí" required><label for="acepto">He leído la <a href="/privacidad/">política de privacidad</a> y acepto que uses estos datos para contestarme.</label></p>
<p class="enviar"><button type="submit" class="boton">Enviar</button></p>
<p class="estado" role="status"></p>
</form>
</div>
</section>`;

  return pagina(w, {
    ruta: '/', inicio: true, clase: 'inicio', guiones: ['mapa', 'mascara', 'formulario'], cuerpo,
    descripcion: a.textoGoogle,
    jsonld: a.url && {
      '@context': 'https://schema.org',
      '@graph': [
        { '@type': 'WebSite', '@id': a.url + '/#web', url: a.url + '/', name: a.nombre, alternateName: new URL(a.url).host, inLanguage: 'es', publisher: { '@id': a.url + '/#marcos' } },
        { '@type': 'ProfilePage', '@id': a.url + '/#pagina', url: a.url + '/', name: `${a.nombre} | ${a.tituloGoogle}`, inLanguage: 'es', dateModified: new Date().toISOString().slice(0, 19) + 'Z', isPartOf: { '@id': a.url + '/#web' }, mainEntity: { '@id': a.url + '/#marcos' } },
        persona(w),
      ],
    },
  });
}
