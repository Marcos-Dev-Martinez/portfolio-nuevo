// Formulario de contacto. Comprueba los campos, dice qué falta junto a cada
// uno y envía sin salir de la página. Si Formspree no acepta ese envío, se
// manda por el camino normal, así ningún mensaje se queda sin enviar.
const form = document.querySelector('#formulario');
const estado = form.querySelector('.estado');
const boton = form.querySelector('button');
const campos = [
  ['nombre', 'Escribe tu nombre.'],
  ['correo', 'Escribe tu correo.'],
  ['mensaje', 'Escribe tu mensaje.'],
  ['acepto', 'Marca la casilla para que pueda contestarte.'],
].map(([id, aviso]) => ({ campo: document.getElementById(id), aviso }));

function error(campo, texto) {
  const id = campo.id + '-error';
  document.getElementById(id)?.remove();
  campo.removeAttribute('aria-invalid');
  campo.removeAttribute('aria-describedby');
  if (!texto) return;
  const span = document.createElement('span');
  span.className = 'error-campo';
  span.id = id;
  span.textContent = texto;
  campo.closest('p').append(span);
  campo.setAttribute('aria-invalid', 'true');
  campo.setAttribute('aria-describedby', id);
}

form.noValidate = true;
for (const { campo } of campos) campo.addEventListener('input', () => error(campo));

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  let primero = null;
  for (const { campo, aviso } of campos) {
    const vacio = campo.type === 'checkbox' ? !campo.checked : !campo.value.trim();
    const malo = !vacio && campo.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(campo.value.trim());
    error(campo, vacio ? aviso : malo ? 'Ese correo no parece completo. Tiene que ser como nombre@ejemplo.com.' : '');
    if (vacio || malo) primero ??= campo;
  }
  if (primero) { primero.focus(); return; }

  boton.disabled = true;
  boton.textContent = 'Enviando…';
  let respuesta = null;
  try {
    respuesta = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
  } catch { /* sin conexión */ }
  boton.disabled = false;
  boton.textContent = 'Enviar mensaje';

  if (respuesta?.ok) {
    form.reset();
    estado.textContent = 'Mensaje enviado. Te contesto en cuanto lo lea.';
    window.contarEvento?.('enviar_formulario');
  } else if (respuesta) {
    form.submit(); // Formspree enseña su propia página y explica qué pasa
  } else {
    estado.textContent = 'No se ha podido enviar, parece que no hay conexión. Lo que has escrito sigue aquí: prueba otra vez o escríbeme al correo.';
  }
});
