// Aviso legal, privacidad y cookies. Los textos cambian solos según lo que
// esté encendido en ajustes.js (Google Analytics y Cloudflare Web Analytics).
import { esc } from '../herramientas/markdown.mjs';
import { pagina } from './base.mjs';

export function legales(w) {
  const a = w.ajustes;
  const ga = !!a.googleAnalytics;
  const cf = !!a.cloudflareAnalytics;
  const mail = `<a href="mailto:${a.correo}">${a.correo}</a>`;
  const hoja = (ruta, titulo, descripcion, html) => ({
    ruta,
    html: pagina(w, { ruta, titulo, descripcion, clase: 'legal', noindex: true, cuerpo: `<article class="hoja ancho"><h1>${titulo}</h1><p class="actualizado">Actualizado el ${esc(a.legalActualizado)}</p>${html}</article>` }),
  });

  return [
    hoja('/aviso-legal/', 'Aviso legal', 'Quién está detrás de esta web y en qué condiciones se usa.', `
<h2>Quién está detrás</h2>
<p>Esta web es de ${esc(a.titular)}, persona física, ${a.nif ? `con NIF ${esc(a.nif)} y ` : ''}${a.domicilio ? `con domicilio en ${esc(a.domicilio)}` : 'con residencia en Valencia (España)'}. Aquí enseño mis proyectos y ofrezco hacer páginas web. Desde esta web no se compra ni se contrata nada: me escribes y lo hablamos. Puedes escribirme a ${mail}. Esta información se da en cumplimiento del artículo 10 de la Ley 34/2002 (LSSI-CE).</p>
<h2>Uso de la web</h2>
<p>Entrar es gratis y no hace falta registrarse. Puedes enlazar cualquier página. No está permitido usarla para hacer daño a otras personas, a la propia web o a los servicios que utiliza.</p>
<h2>Propiedad intelectual</h2>
<p>Los textos, el diseño y el código de esta web son míos, salvo lo que se indica aquí. No se pueden copiar para usarlos como propios sin permiso. El código de los proyectos que está publicado en GitHub se rige por lo que diga cada repositorio.</p>
<ul>
<li>Las capturas de los proyectos enseñan trabajos propios. Las marcas, portadas de discos e imágenes que aparecen dentro son de sus titulares.</li>
<li>El generador de SQL usa <a href="https://sql.js.org" target="_blank" rel="noopener">sql.js<span class="oculto"> (se abre en otra pestaña)</span></a>, que es SQLite para el navegador, con licencia MIT.</li>
<li>Las tipografías Saira Condensed y Overpass tienen licencia SIL Open Font License 1.1 y se sirven desde esta misma web.</li>
</ul>
<h2>Qué parte es de la IA</h2>
<p>Esta web y las del apartado «Webs» están hechas con la ayuda de Claude, una inteligencia artificial. En los proyectos marcados como «hecho con IA», el código lo escribió una inteligencia artificial y yo los dirigí y los probé. En la página de cada uno se explica quién hizo qué.</p>
<h2>Enlaces a otras webs</h2>
<p>Hay enlaces a mis proyectos, a mis redes (LinkedIn, YouTube, Instagram y TikTok), a GitHub, a Roblox, a Claude y a las páginas que comprueban mis certificados. Cada una tiene sus propias condiciones y su propia política de privacidad.</p>
<h2>Responsabilidad</h2>
<p>Intento que todo esté al día y funcione, pero no puedo garantizar que la web esté siempre disponible ni que no haya ningún error. Si ves uno, dímelo y lo corrijo.</p>
<h2 id="accesibilidad">Accesibilidad</h2>
<p>La web está hecha para cumplir las pautas WCAG 2.1, nivel AA: se maneja con el teclado, los textos tienen contraste suficiente, las imágenes llevan descripción y las animaciones se apagan si tu sistema pide menos movimiento. Si algo te impide usarla, escríbeme a ${mail}.</p>
<h2>Ley aplicable</h2>
<p>Se aplica la ley española. Si hay un conflicto, lo resolverán los juzgados que correspondan según esa ley.</p>`),

    hoja('/privacidad/', 'Política de privacidad', 'Qué datos se recogen en esta web, para qué y cómo pedir que se borren.', `
<div class="resumen-legal"><p><strong>En corto:</strong> solo tengo los datos que me envíes por el formulario o por correo, y los uso para contestarte.${ga ? ' Si aceptas las cookies, Google Analytics me da estadísticas de visitas.' : ' No hay cookies de analítica.'}${cf ? ' También cuento las visitas con Cloudflare, sin cookies.' : ''}</p></div>
<h2>Responsable</h2>
<p>${esc(a.nombre)}, Valencia (España). Correo: ${mail}.</p>
<h2>Si me escribes</h2>
<p>El formulario pide por qué me escribes, tu nombre y tu correo. El mensaje es opcional, salvo si eliges «Otra cosa». Lo uso todo solo para leerte y contestarte.</p>
<ul>
<li><strong>Base legal:</strong> tu consentimiento, que das al marcar la casilla (artículo 6.1.a del RGPD). Puedes retirarlo cuando quieras.</li>
<li><strong>Cuánto tiempo:</strong> lo que dure la conversación y, como mucho, un año desde el último mensaje, salvo que la ley obligue a más.</li>
<li><strong>Quién lo procesa:</strong> Formspree, Inc., que recibe el formulario y me lo reenvía por correo. Tiene sus servidores en Estados Unidos, así que hay una transferencia internacional, amparada en las cláusulas contractuales tipo de la Comisión Europea. También interviene Google, porque mi correo es de Gmail.</li>
</ul>
<p>Si prefieres no usar el formulario, escríbeme directamente a ${mail}.</p>
<h2>Si solo miras la web</h2>
<p>La web está alojada en Cloudflare, Inc. Para enseñarte la página y protegerla de ataques, Cloudflare recibe tu dirección IP y los datos técnicos de la conexión, como hace cualquier servidor. La base legal es el interés legítimo en que la web funcione y sea segura (artículo 6.1.f del RGPD). Cloudflare actúa como encargado del tratamiento, con las cláusulas contractuales tipo de la Comisión Europea para los datos que salgan de Europa.</p>
<p>Las tipografías y las imágenes se sirven desde esta misma web, así que tu navegador no se conecta con otras empresas al entrar${cf || ga ? ', salvo lo que se explica en el siguiente apartado' : ''}.</p>
<p>En los generadores de ejercicios, lo que escribes se corrige dentro de tu navegador. No me llega a mí ni a nadie.</p>
${cf || ga ? '<h2>Estadísticas de visitas</h2>' : ''}
${cf ? '<p><strong>Cloudflare Web Analytics.</strong> Cuenta las visitas y mide lo que tarda en cargar cada página. No usa cookies, no guarda nada en tu dispositivo y no te reconoce de una visita a otra. La base legal es el interés legítimo en saber si la web funciona bien.</p>' : ''}
${ga ? `<p><strong>Google Analytics 4.</strong> Solo se carga si pulsas «Aceptar» en el aviso de cookies. Me dice cuántas personas entran, desde qué país, con qué tipo de dispositivo, qué páginas miran y qué enlaces pulsan. Los datos de cada visitante se borran a los 2 meses; después solo quedan los totales. Lo presta Google Ireland Limited, y los datos pueden tratarse en Estados Unidos bajo el Marco de Privacidad de Datos UE-EE. UU. He desactivado las funciones de publicidad. La base legal es tu consentimiento, y lo puedes retirar con el botón «Cambiar mi elección de cookies» que hay al final de cada página. Los detalles están en la <a href="/cookies/">política de cookies</a>.</p>` : ''}
<h2>Tus derechos</h2>
<p>Puedes pedirme que te diga qué datos tuyos tengo, que los corrija, los borre, los limite o te los entregue, y puedes oponerte a que los use. Escríbeme a ${mail} y te contesto en un mes como máximo. Si hay dudas razonables de que seas tú, te pediré algún dato más para comprobarlo.</p>
<p>Si crees que no lo he hecho bien, puedes reclamar ante la <a href="https://www.aepd.es" target="_blank" rel="noopener">Agencia Española de Protección de Datos<span class="oculto"> (se abre en otra pestaña)</span></a>.</p>
<h2>Menores</h2>
<p>Si tienes menos de 14 años, pide a tu madre, a tu padre o a quien te cuide que me escriba por ti.</p>
<h2>Lo que no hago</h2>
<p>No vendo ni cedo datos, no hago perfiles y no tomo decisiones automáticas con ellos.</p>`),

    hoja('/cookies/', 'Política de cookies', 'Qué guarda esta web en tu navegador y cómo cambiarlo.', ga ? `
<div class="resumen-legal"><p><strong>En corto:</strong> las únicas cookies son las de Google Analytics, y solo se ponen si aceptas. Si rechazas, la web funciona igual.</p><p class="solo-js"><button type="button" class="boton" data-cookies="abrir">Cambiar mi elección de cookies</button></p></div>
<h2>Qué se guarda</h2>
<div class="tabla" role="region" aria-label="Lo que se guarda en tu navegador" tabindex="0"><table>
<thead><tr><th scope="col">Nombre</th><th scope="col">De quién</th><th scope="col">Para qué</th><th scope="col">Cuánto dura</th><th scope="col">¿Pide permiso?</th></tr></thead>
<tbody>
<tr><td><code>eleccion-cookies</code></td><td>Esta web</td><td>Recordar si has aceptado o rechazado, para no preguntarte en cada página. No es una cookie: se guarda en el almacenamiento local.</td><td>12 meses</td><td>No, es necesaria</td></tr>
<tr><td><code>ipv4-…</code>, <code>vlsm-…</code>, <code>averias-…</code>, <code>ipv6gen…</code> y <code>sqlgen…</code></td><td>Esta web</td><td>Solo si usas los generadores de ejercicios: recordar el nivel que eliges, cuántos llevas resueltos y el SQL que tienes a medias. Es almacenamiento local y no sale de tu dispositivo.</td><td>Hasta que lo borres</td><td>No, hace falta para lo que pides</td></tr>
<tr><td><code>_ga</code></td><td>Google Analytics</td><td>Distinguir a una persona de otra al contar visitas</td><td>13 meses</td><td>Sí</td></tr>
<tr><td><code>_ga_${esc(a.googleAnalytics.replace(/^G-/, ''))}</code></td><td>Google Analytics</td><td>Mantener el estado de la visita</td><td>13 meses</td><td>Sí</td></tr>
</tbody></table></div>
<h2>Cómo funciona el aviso</h2>
<p>Hasta que no pulses «Aceptar», Google Analytics no se carga: tu navegador no se conecta con Google y no se guarda ninguna cookie. Si pulsas «Rechazar», solo se recuerda tu respuesta. Pasados 12 meses se vuelve a preguntar.</p>
<h2>Cómo cambiar de idea</h2>
<p>El botón «Cambiar mi elección de cookies» está al final de todas las páginas. Si habías aceptado y ahora rechazas, las cookies de Google Analytics se borran en ese momento. También puedes borrar o bloquear cookies desde los ajustes de tu navegador.</p>
<h2>Quién recibe los datos</h2>
<p>Google Ireland Limited, que los trata por encargo mío. Puede tratarlos en Estados Unidos bajo el Marco de Privacidad de Datos UE-EE. UU. He desactivado las funciones de publicidad y no se comparten con Google Ads. Tienes más información en la <a href="https://policies.google.com/privacy?hl=es" target="_blank" rel="noopener">política de privacidad de Google<span class="oculto"> (se abre en otra pestaña)</span></a> y en la <a href="/privacidad/">mía</a>.</p>
${cf ? '<h2>Cloudflare Web Analytics</h2><p>También mide visitas, pero sin cookies y sin guardar nada en tu dispositivo, por eso no necesita permiso.</p>' : ''}
<h2>Normas que se aplican</h2>
<p>Artículo 22.2 de la Ley 34/2002 (LSSI-CE), Reglamento (UE) 2016/679 (RGPD), Ley Orgánica 3/2018 y la guía sobre cookies de la Agencia Española de Protección de Datos.</p>` : `
<div class="resumen-legal"><p><strong>En corto:</strong> esta web no usa cookies. Por eso no sale ningún aviso al entrar.</p></div>
<h2>Qué se guarda en tu navegador</h2>
<p>No hay cookies propias ni de otras empresas, ni píxeles de seguimiento. Si usas los generadores de ejercicios, tu navegador recuerda el nivel que eliges, cuántos llevas resueltos y el SQL que tienes a medias. Es almacenamiento local, no sale de tu dispositivo y lo puedes borrar cuando quieras.</p>
${cf ? '<h2>Estadísticas de visitas</h2><p>Uso Cloudflare Web Analytics, que cuenta visitas sin cookies y sin guardar nada en tu dispositivo.</p>' : ''}
<h2>Los enlaces</h2>
<p>Si pulsas un enlace a otra web, como GitHub o uno de mis proyectos, esa web puede usar sus propias cookies. Aquí no se carga nada suyo hasta que lo pulsas.</p>
<h2>Si esto cambia</h2>
<p>Si algún día uso cookies que necesiten permiso, primero saldrá un aviso con «Rechazar» y «Aceptar» al mismo nivel, y esta página se actualizará antes de encenderlas.</p>
<h2>Normas que se aplican</h2>
<p>Artículo 22.2 de la Ley 34/2002 (LSSI-CE), Reglamento (UE) 2016/679 (RGPD) y Ley Orgánica 3/2018.</p>`),
  ];
}
