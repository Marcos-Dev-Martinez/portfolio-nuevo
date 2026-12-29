// Página 404: enseña qué dirección ha fallado y busca a qué se parece.
const limpio = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const trozos = (t) => limpio(t).split(/[^a-z0-9]+/).filter((x) => x.length > 2 && x !== 'html' && x !== 'proyectos');
let ruta = location.pathname;
try { ruta = decodeURIComponent(ruta); } catch { /* dirección rara: se deja como está */ }

// Solo letras, números y poco más, para que nadie use la dirección para escribir aquí lo que quiera
const visible = ruta.replace(/[^\p{L}\p{N}/._-]/gu, '');
document.querySelector('#ping-ruta').textContent = visible.length > 34 ? visible.slice(0, 33) + '…' : visible;

// Cuánto se parecen dos palabras, de 0 a 1: cuenta las letras que habría que
// cambiar, quitar, poner o girar para pasar de una a otra.
function parecido(a, b) {
  if (Math.min(a.length, b.length) > 3 && a !== b && (a.includes(b) || b.includes(a))) return 0.9;
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let k = 1; k <= b.length; k++) d[0][k] = k;
  for (let i = 1; i <= a.length; i++) {
    for (let k = 1; k <= b.length; k++) {
      d[i][k] = Math.min(d[i - 1][k] + 1, d[i][k - 1] + 1, d[i - 1][k - 1] + (a[i - 1] !== b[k - 1]));
      if (i > 1 && k > 1 && a[i - 1] === b[k - 2] && a[i - 2] === b[k - 1]) d[i][k] = Math.min(d[i][k], d[i - 2][k - 2] + 1);
    }
  }
  return 1 - d[a.length][b.length] / Math.max(a.length, b.length);
}

const buscado = trozos(ruta);
const caja = document.querySelector('#pistas');
const lista = [...caja.querySelectorAll('li')].map((li) => {
  const suyos = trozos(li.dataset.claves);
  const notas = buscado.map((x) => Math.max(...suyos.map((y) => parecido(x, y)))).filter((n) => n > 0.7);
  return [li, notas.reduce((t, n) => t + n, 0)];
}).sort((x, y) => y[1] - x[1]);
const buenos = lista.filter(([, n], i) => n > 0 && i < 3);
lista.forEach(([li]) => li.remove());
if (buenos.length) {
  caja.querySelector('ul').append(...buenos.map(([li]) => li));
  caja.hidden = false;
}
