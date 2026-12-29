// Aviso de cookies y Google Analytics. Este archivo solo se carga si hay un
// identificador en ajustes.js, y no se conecta con Google hasta que alguien
// pulsa «Aceptar».
const ID = document.querySelector('script[data-ga]').dataset.ga;
const CLAVE = 'eleccion-cookies';
const DOCE_MESES = 365 * 24 * 60 * 60 * 1000;
const aviso = document.querySelector('#cookies');
let volverA = null;

function leer() {
  try {
    const e = JSON.parse(localStorage.getItem(CLAVE));
    return e && Date.now() - e.fecha < DOCE_MESES ? e.valor : null;
  } catch { return null; }
}
function guardar(valor) {
  try { localStorage.setItem(CLAVE, JSON.stringify({ valor, fecha: Date.now() })); } catch { /* navegación privada */ }
}

function cargarGoogle() {
  if (window.gtag) return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() { window.dataLayer.push(arguments); };
  window.gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
  window.gtag('js', new Date());
  window.gtag('config', ID, { allow_google_signals: false, allow_ad_personalization_signals: false, cookie_expires: 395 * 24 * 60 * 60 });
  const s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
  document.head.append(s);
}

function borrarCookies() {
  const partes = location.hostname.split('.');
  const dominios = ['', ...partes.map((_, i) => '; domain=.' + partes.slice(i).join('.'))];
  for (const c of document.cookie.split('; ')) {
    const nombre = c.split('=')[0];
    if (/^_ga(_|$)/.test(nombre)) for (const d of dominios) document.cookie = `${nombre}=; Max-Age=0; path=/${d}`;
  }
}

// Lo usan los demás archivos. Si no se ha aceptado, no hace nada.
window.contarEvento = (nombre, datos) => window.gtag?.('event', nombre, datos);
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[data-evento]');
  if (a) window.contarEvento(a.dataset.evento, { enlace: a.href });
});

document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-cookies]');
  if (!b) return;
  const orden = b.dataset.cookies;
  if (orden === 'abrir') {
    volverA = b;
    aviso.hidden = false;
    aviso.querySelector('button').focus();
    return;
  }
  const antes = leer();
  guardar(orden);
  aviso.hidden = true;
  volverA?.focus();
  volverA = null;
  if (orden === 'si') cargarGoogle();
  else {
    borrarCookies();
    if (antes === 'si') location.reload(); // para descargar lo que ya estuviera en marcha
  }
});

const eleccion = leer();
if (eleccion === 'si') cargarGoogle();
else if (!eleccion) aviso.hidden = false;
