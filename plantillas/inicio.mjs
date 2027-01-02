import { esc } from '../herramientas/markdown.mjs';
import { pagina, enlaceFuera, flecha, fuera, redes } from './base.mjs';
import { listaCapitulos, SECCION } from './blog.mjs';

const PASOS = [
  ['Me cuentas tu idea', 'Qué necesitas y para cuándo.'],
  ['Te enseño el diseño', 'Lo ves antes de que la programe.'],
  ['La programo', 'Y la pruebas en tu móvil.'],
  ['La publicamos', 'Con tu dominio y sus páginas legales.'],
];

// Cada proyecto del carrusel. Toda la ficha lleva a su página, y el botón, a la web.
// /#generadores, un enlace de la portada anterior, abre el carrusel por el primero de ellos
const ficha = (w, p, i) => `<li${p.linea === 'generadores' && w.proyectos[i - 1]?.linea !== 'generadores' ? ' id="generadores"' : ''}>
${p.imagen ? w.img(p.imagen, p.alt, '(min-width: 600px) 480px, 84vw') : `<div class="sin-foto" aria-hidden="true">${esc(p.abrir.map((x) => x.nombre).join(' '))}</div>`}
<div class="ficha-texto">
<p class="ficha-tipo">${esc(p.tipo)}</p>
<h3><a href="/proyectos/${p.slug}/">${esc(p.titulo)}</a></h3>
<p>${esc(p.resumen)}</p>
<p class="ficha-enlaces"><span aria-hidden="true">Ver cómo es</span>${p.web ? enlaceFuera(p.web, p.boton, '', p.titulo) : ''}</p>
</div>
</li>`;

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
  const { ajustes: a, formacion } = w;
  // Los dibujos en 3D están en imagenes/formas/
  const forma = (nombre, sizes, opciones) => w.img(`formas/${nombre}.webp`, '', sizes, opciones);

  const cuerpo = `<section class="portada ancho">
<h1>${a.nombre.split(' ').map((t) => `<span>${esc(t)}</span>`).join(' ')}</h1>
<div class="objeto">${forma('codigo', '(min-width: 1180px) 520px, (min-width: 761px) 40vw, 290px', { eager: true })}</div>
<div class="portada-texto">
<p class="portada-que">Hago páginas web en&nbsp;Valencia</p>
<p>Diseño tu página, la programo y la publico con tu dominio.</p>
<p class="botones"><a class="boton" href="#contacto">Pide tu web</a><a class="boton hueco" href="#red">Ver proyectos</a></p>
</div>
</section>

<section class="proyectos" id="red">
<div class="proyectos-titulo ancho">
<h2 id="proyectos">Proyectos</h2>
<p class="flechas solo-js"><button type="button" class="pausa" aria-label="Parar el carrusel"><svg viewBox="0 0 20 20" aria-hidden="true"><path class="pausa-parar" d="M5 3h3.5v14H5zM11.5 3H15v14h-3.5z"/><path class="pausa-seguir" d="M6 3l11 7-11 7z"/></svg></button><button type="button" data-mover="-1" aria-label="Proyectos anteriores">${flecha}</button><button type="button" data-mover="1" aria-label="Más proyectos">${flecha}</button></p>
</div>
<ul class="carrusel" tabindex="0" aria-labelledby="proyectos">
${w.proyectos.map((p, i) => ficha(w, p, i)).join('\n')}
<li class="ficha-tuya"><p>La siguiente, la&nbsp;tuya</p><a class="boton" href="#contacto">Pide tu web</a></li>
</ul>
<p class="proyectos-todos ancho"><a href="/proyectos/">Ver los ${w.proyectos.length} proyectos en una lista</a></p>
</section>

<section class="pasos ancho">
<h2>Así hacemos tu web</h2>
<ol>
${PASOS.map(([t, x], i) => `<li><span class="paso-n" aria-hidden="true">${i + 1}</span><div><h3>${t}</h3><p>${x}</p></div></li>`).join('\n')}
</ol>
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

${w.capitulos.length ? `<section class="del-blog" id="por-mi-cuenta">
<div class="ancho">
<div class="del-blog-titulo"><h2>${SECCION.nombre}</h2><p><a href="${SECCION.ruta}">Todos los capítulos</a></p></div>
${listaCapitulos(w, w.capitulos.slice(0, 3), 3)}
</div>
</section>

` : ''}<section class="formacion" id="formacion">
<div class="ancho">
<h2>Formación que se puede comprobar</h2>
<ol>
${[...formacion].reverse().map((c) => `<li>${c.encurso ? '<span class="encurso" aria-hidden="true"></span>' : forma('bola', '52px')}<p class="curso-fecha">${esc(c.fecha)}</p><h3>${esc(c.nombre)}</h3><p>${esc(c.centro)}</p>${c.caducaTexto ? `<p>Válido hasta el ${c.caducaTexto}</p>` : ''}${c.enlace ? `<p><a class="boton hueco" href="${esc(c.enlace)}" target="_blank" rel="noopener" data-evento="certificado">Comprobar<span class="oculto"> ${esc(c.nombre)}</span>${fuera}</a></p>` : ''}</li>`).join('\n')}
</ol>
</div>
</section>

<section class="contacto" id="contacto">
<div class="ancho">
<div class="contacto-texto">
<h2>¿Hablamos?</h2>
<p>Cuéntame qué web necesitas y te contesto yo.</p>
<div class="tarjeta">
<div><h3>¿Necesitas una web?</h3><p>Diseño, código, dominio y páginas legales.</p><p><a class="boton" href="#nombre" data-motivo="${esc(a.motivos[0].texto)}">Cuéntame tu idea</a></p></div>
${forma('bola', '110px')}
</div>
<div class="tarjeta oscura">
<div><h3>¿Buscas desarrollador?</h3><p>HTML, CSS, JavaScript, Firebase y Git.</p><p><a class="boton" href="/cv-marcos-martinez.pdf" download data-evento="cv">Descargar mi CV</a></p></div>
${forma('llaves', '130px')}
</div>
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
${a.motivos.map((m, i) => `<label class="motivo"><input type="radio" name="motivo" value="${esc(m.texto)}" required data-pista="${esc(m.pista || '')}"${m.mensaje ? ' data-mensaje' : ''}${i ? '' : ' checked'}><span>${esc(m.texto)}</span></label>`).join('\n')}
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
    ruta: '/', inicio: true, clase: 'inicio', guiones: ['portada', 'formulario'], cuerpo,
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
