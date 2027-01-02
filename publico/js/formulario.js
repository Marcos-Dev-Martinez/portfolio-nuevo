// Formulario de contacto. Comprueba los campos, dice qué falta junto a cada
// uno y envía sin salir de la página. Si Formspree no acepta ese envío, se
// manda por el camino normal, así ningún mensaje se queda sin enviar.
const form = document.querySelector('#formulario');
const estado = form.querySelector('.estado');
const boton = form.querySelector('button');
const grupo = document.getElementById('motivo');
const motivos = [...form.querySelectorAll('[name="motivo"]')];
const mensaje = document.getElementById('mensaje');
const pista = document.getElementById('pista');
const opcional = form.querySelector('.opcional');
const asunto = form.querySelector('[name="_subject"]');
const campos = [
  ['motivo', 'Elige una opción.'],
  ['nombre', 'Escribe tu nombre.'],
  ['correo', 'Escribe tu correo.'],
  ['mensaje', 'Cuéntame de qué se trata.'],
  ['acepto', 'Marca la casilla para que pueda contestarte.'],
].map(([id, aviso]) => ({ campo: document.getElementById(id), aviso }));

const elegido = () => motivos.find((m) => m.checked);

function describe(campo, error) {
  const ids = [campo === mensaje && !pista.hidden && pista.id, error].filter(Boolean);
  if (ids.length) campo.setAttribute('aria-describedby', ids.join(' '));
  else campo.removeAttribute('aria-describedby');
}

function error(campo, texto) {
  const id = campo.id + '-error';
  document.getElementById(id)?.remove();
  campo.removeAttribute('aria-invalid');
  describe(campo);
  if (!texto) return;
  const span = document.createElement('span');
  span.className = 'error-campo';
  span.id = id;
  span.textContent = texto;
  (campo === grupo ? grupo : campo.closest('p')).append(span);
  campo.setAttribute('aria-invalid', 'true');
  describe(campo, id);
}

// Al elegir un motivo cambia la pista del mensaje, y en «Otra cosa» hace falta escribirlo.
function alElegir() {
  const m = elegido();
  pista.textContent = m?.dataset.pista || '';
  pista.hidden = !pista.textContent;
  mensaje.required = Boolean(m && 'mensaje' in m.dataset);
  opcional.hidden = mensaje.required;
  error(mensaje);
}

function falta(campo) {
  if (campo === grupo) return !elegido();
  if (campo === mensaje && !mensaje.required) return false;
  return campo.type === 'checkbox' ? !campo.checked : !campo.value.trim();
}

form.noValidate = true;
for (const { campo } of campos) campo.addEventListener('input', () => error(campo));
grupo.addEventListener('change', alElegir);
alElegir(); // el motivo que sale ya elegido, o el que recuerde el navegador

// «Cuéntame tu idea» marca el motivo y deja el cursor en el nombre
document.querySelector('[data-motivo]')?.addEventListener('click', (e) => {
  e.preventDefault();
  motivos.find((m) => m.value === e.currentTarget.dataset.motivo).checked = true;
  alElegir();
  error(grupo);
  form.nombre.focus();
});

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  let primero = null;
  for (const { campo, aviso } of campos) {
    const vacio = falta(campo);
    const malo = !vacio && campo.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(campo.value.trim());
    error(campo, vacio ? aviso : malo ? 'Ese correo no parece completo. Tiene que ser como nombre@ejemplo.com.' : '');
    if (vacio || malo) primero ??= campo === grupo ? motivos[0] : campo;
  }
  if (primero) { primero.focus(); return; }

  // El correo llega ya clasificado: «Prácticas · Ana»
  asunto.value = `${elegido().value} · ${form.nombre.value.trim()}`;
  boton.disabled = true;
  boton.textContent = 'Enviando…';
  let respuesta = null;
  try {
    respuesta = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
  } catch { /* sin conexión */ }
  boton.disabled = false;
  boton.textContent = 'Enviar';

  if (respuesta?.ok) {
    form.reset();
    alElegir();
    estado.textContent = 'Enviado. Te contesto en cuanto lo lea.';
    window.contarEvento?.('enviar_formulario');
  } else if (respuesta) {
    form.submit(); // Formspree enseña su propia página y explica qué pasa
  } else {
    estado.textContent = 'No se ha podido enviar, parece que no hay conexión. Lo que has escrito sigue aquí: prueba otra vez o escríbeme al correo.';
  }
});
