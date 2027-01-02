// El dibujo en 3D de la portada se mueve un poco hacia el ratón
const objeto = document.querySelector('.objeto');
if (matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) {
  addEventListener('pointermove', (e) => {
    if (scrollY > innerHeight) return;
    objeto.style.transform = `translate(${((e.clientX / innerWidth - 0.5) * 28).toFixed(1)}px, ${((e.clientY / innerHeight - 0.5) * 20).toFixed(1)}px)`;
  }, { passive: true });
}

// ── El carrusel ──
// Pasa solo, de ficha en ficha, y al llegar al final vuelve a empezar. Con el dedo,
// la rueda o el teclado se mueve sin ayuda de este archivo.
const CADA = 3500; // milisegundos entre ficha y ficha
const ESPERA = 8000; // lo que se queda quieto después de que alguien lo mueva
const carrusel = document.querySelector('.carrusel');
const flechas = [...document.querySelectorAll('[data-mover]')];
const pausa = document.querySelector('.pausa');
const quieto = matchMedia('(prefers-reduced-motion: reduce)');
const conRaton = matchMedia('(hover: hover)');
let parado = false, seVe = false, hasta = 0;

const paso = () => carrusel.children[1].offsetLeft - carrusel.children[0].offsetLeft;
const resto = () => carrusel.scrollWidth - carrusel.clientWidth - carrusel.scrollLeft;
const mover = (left) => carrusel.scrollTo({ left, behavior: quieto.matches ? 'auto' : 'smooth' });

// Las flechas pasan de una vez todas las fichas que se ven enteras
for (const b of flechas) b.addEventListener('click', () => {
  hasta = Date.now() + ESPERA;
  mover(carrusel.scrollLeft + b.dataset.mover * paso() * Math.max(1, Math.floor(carrusel.clientWidth / paso())));
});
function alMover() {
  flechas[0].disabled = carrusel.scrollLeft < 4;
  flechas[1].disabled = resto() < 4;
}
carrusel.addEventListener('scroll', alMover, { passive: true });
addEventListener('resize', alMover);
alMover();

function parar(si) {
  parado = si;
  pausa.classList.toggle('parado', si);
  pausa.setAttribute('aria-label', si ? 'Poner en marcha el carrusel' : 'Parar el carrusel');
}
pausa.addEventListener('click', () => { parar(!parado); hasta = 0; });
parar(quieto.matches); // quien pide menos movimiento se lo encuentra parado

// Se espera si alguien lo está mirando de cerca: ratón encima, el dedo o el teclado
for (const e of ['pointerdown', 'touchmove', 'wheel', 'keydown']) carrusel.addEventListener(e, () => { hasta = Date.now() + ESPERA; }, { passive: true });
new IntersectionObserver(([e]) => { seVe = e.isIntersecting; }, { threshold: 0.5 }).observe(carrusel);
setInterval(() => {
  const ocupado = (conRaton.matches && carrusel.matches(':hover')) || carrusel.contains(document.activeElement);
  if (parado || !seVe || ocupado || document.hidden || Date.now() < hasta) return;
  mover(resto() < 4 ? 0 : carrusel.scrollLeft + paso());
}, CADA);

// Un enlace a /#generadores, de la portada anterior, lleva a su primera ficha
if (location.hash === '#generadores') document.getElementById('generadores').scrollIntoView({ inline: 'start', block: 'center' });
