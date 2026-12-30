// El mapa de la portada: al pulsar un puerto, un paquete recorre el cable hasta
// el switch y el proyecto sale en su pantalla. Sin JavaScript, cada puerto es un enlace a su
// página, así que no se pierde nada.
const red = document.querySelector('#red');
const mapa = red.querySelector('.mapa');
const ficha = red.querySelector('#ficha');
const tablero = red.querySelector('.tablero');
const anuncio = red.querySelector('#anuncio');
const paquete = red.querySelector('.paquete');
const pestanas = [...red.querySelectorAll('.pestanas button')];
const lineas = [...red.querySelectorAll('.linea')];
const quieto = matchMedia('(prefers-reduced-motion: reduce)');
const estrecho = matchMedia('(max-width: 719px)');
const ancho = matchMedia('(min-width: 1180px)');

// Con JavaScript, los enlaces pasan a ser botones
const puertos = [...red.querySelectorAll('a.puerto')].map((a) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'puerto';
  b.dataset.id = a.dataset.id;
  b.append(...a.childNodes);
  b.setAttribute('aria-pressed', a.hasAttribute('data-elegido'));
  a.replaceWith(b);
  return b;
});
let elegido = puertos.find((b) => b.getAttribute('aria-pressed') === 'true') || puertos[0];

// En el móvil la ficha va justo debajo de su puerto; en lo demás, en su sitio
function colocar() {
  if (estrecho.matches) elegido.closest('li').append(ficha);
  else if (ficha.parentNode !== tablero) tablero.append(ficha);
}

function mandarPaquete(li) {
  if (quieto.matches || !ancho.matches || !paquete.animate) return;
  paquete.style.offsetPath = `path('${li.dataset.camino}')`;
  paquete.animate(
    [{ offsetDistance: '100%', opacity: 1 }, { offsetDistance: '0%', opacity: 1 }],
    { duration: 520, easing: 'cubic-bezier(.5,0,.4,1)' },
  );
  // La pantalla cambia de color al momento y el proyecto aparece cuando llega el paquete
  for (const x of ficha.firstElementChild.children) x.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160, delay: 300, fill: 'backwards' });
}

function elegir(boton) {
  const li = boton.closest('li');
  const linea = boton.closest('.linea');
  const arribaAntes = boton.getBoundingClientRect().top;
  for (const b of puertos) b.setAttribute('aria-pressed', b === boton);
  elegido = boton;
  ficha.dataset.linea = linea.dataset.linea;
  ficha.replaceChildren(li.querySelector('template').content.cloneNode(true));
  colocar();
  // En el móvil, al cerrarse la ficha de arriba el puerto se movería del dedo
  if (estrecho.matches) scrollBy({ top: boton.getBoundingClientRect().top - arribaAntes, behavior: 'instant' });
  mandarPaquete(li);
  anuncio.textContent = `Conectado: ${ficha.querySelector('h2').textContent}. ${ancho.matches ? 'Sale en la pantalla del switch' : `La ficha está ${estrecho.matches ? 'debajo' : 'al lado'}`}.`;
  window.contarEvento?.('ver_ficha', { proyecto: boton.dataset.id.slice(2) });
}

mapa.addEventListener('click', (e) => {
  const b = e.target.closest('button.puerto');
  if (!b) return;
  elegir(b);
  // Que nunca parezca que no pasa nada: si la ficha no cabe en la pantalla del móvil, se sube el puerto
  if (estrecho.matches && ficha.getBoundingClientRect().bottom > innerHeight) b.scrollIntoView({ block: 'start' });
});

function abrirCable(id) {
  for (const q of pestanas) q.setAttribute('aria-pressed', q.dataset.ver === id);
  for (const l of lineas) l.toggleAttribute('data-activa', l.dataset.linea === id);
}

// Pestañas de los cables, en pantallas pequeñas
const elegirCable = (id) => {
  abrirCable(id);
  elegir(lineas.find((l) => l.dataset.linea === id).querySelector('button.puerto'));
};
for (const p of pestanas) p.addEventListener('click', () => elegirCable(p.dataset.ver));

// «Generadores», en el menú, lleva al mapa con ese cable ya elegido
function irAlCable() {
  if (location.hash !== '#generadores') return;
  if (elegido.closest('.linea').id !== 'generadores') elegirCable('generadores');
  (ancho.matches ? red : red.querySelector('.pestanas')).scrollIntoView();
}
document.addEventListener('click', (e) => {
  if (e.target.closest('a[href="#generadores"]')) setTimeout(irAlCable);
});

// Al ensanchar o girar la pantalla, la pestaña sigue al puerto elegido
function alCambiar() {
  abrirCable(elegido.closest('.linea').dataset.linea);
  colocar();
}
estrecho.addEventListener('change', alCambiar);
ancho.addEventListener('change', alCambiar);
colocar();
irAlCable();
addEventListener('load', irAlCable); // el navegador baja al enlace por su cuenta al terminar de cargar
