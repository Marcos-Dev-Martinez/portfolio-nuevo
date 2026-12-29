// La máscara de 32 interruptores. Con el ratón o el dedo se tocan los
// interruptores; con el teclado se usa el control, que hace lo mismo.
const control = document.querySelector('#prefijo');
const bits = [...document.querySelectorAll('.bit')];
const ver = (id, texto) => { document.getElementById(id).textContent = texto; };

function pintar(n) {
  const mascara = [0, 1, 2, 3].map((o) => 256 - 2 ** (8 - Math.max(0, Math.min(8, n - o * 8)))).join('.');
  const equipos = (2 ** (32 - n) - 2).toLocaleString('es-ES', { useGrouping: 'always' }) + ' equipos';
  bits.forEach((b, i) => b.classList.toggle('red', i < n));
  ver('m-prefijo', '/' + n);
  ver('m-mascara', mascara);
  ver('m-equipos', equipos);
  control.value = n;
  control.setAttribute('aria-valuetext', `barra ${n}, máscara ${mascara}, ${equipos}`);
}

control.addEventListener('input', () => pintar(Number(control.value)));
document.querySelector('.bits').addEventListener('click', (e) => {
  const b = e.target.closest('.bit');
  if (!b) return;
  const k = Number(b.dataset.bit);
  const n = Number(control.value);
  pintar(Math.max(1, Math.min(30, k === n ? k - 1 : k)));
});
pintar(Number(control.value));
