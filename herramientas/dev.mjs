// Ver la web en tu ordenador mientras la cambias:  npm run dev
// Abre http://localhost:8787. Al guardar un archivo se vuelve a construir;
// recarga la página para ver el cambio. Aquí salen también los borradores del blog.
import { watch } from 'node:fs';
import { spawn } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
// Cada construcción va en un proceso nuevo, así se notan también los cambios
// en las plantillas.
const construir = () => new Promise((r) => spawn(process.execPath, [join(raiz, 'herramientas/construir.mjs')], { stdio: 'inherit', env: { ...process.env, BORRADORES: '1' } }).on('exit', r));

if ((await construir()) !== 0) process.exit(1);
spawn('npx wrangler dev --port 8787', { cwd: raiz, stdio: 'inherit', shell: true }).on('exit', (c) => process.exit(c ?? 0));

let espera = null, ocupado = false, otra = false;
async function cambio() {
  if (ocupado) { otra = true; return; }
  ocupado = true;
  await construir();
  ocupado = false;
  if (otra) { otra = false; cambio(); }
}
for (const c of ['ajustes.js', 'contenido', 'plantillas', 'publico', 'imagenes']) {
  watch(join(raiz, c), { recursive: c !== 'ajustes.js' }, () => { clearTimeout(espera); espera = setTimeout(cambio, 200); });
}
