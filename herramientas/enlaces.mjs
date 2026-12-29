// Comprueba que las webs enlazadas siguen funcionando y que ningún
// certificado está a punto de caducar:  npm run enlaces
// GitHub lo ejecuta solo cada lunes y, si algo falla, abre un aviso.
import { appendFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import ajustes from '../ajustes.js';
import { leerContenido } from './contenido.mjs';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const { proyectos, formacion } = leerContenido(raiz);
const enlaces = new Map();
const apuntar = (url, donde) => { if (url?.startsWith('https://')) enlaces.set(url, [...(enlaces.get(url) || []), donde]); };
for (const p of proyectos) {
  apuntar(p.web, p.titulo);
  apuntar(p.codigo, `${p.titulo} (código)`);
  for (const [, u] of p.cuerpo.matchAll(/\]\((https?:[^)\s]+)\)/g)) apuntar(u, `${p.titulo} (texto)`);
  for (const t of p.abrir || []) apuntar(t.url, `${p.titulo}, ${t.nombre}`);
}
for (const c of formacion) apuntar(c.enlace, c.nombre);
apuntar(ajustes.github, 'Contacto');
if (ajustes.url) apuntar(ajustes.url, 'Esta web');

async function probar(url) {
  let ultimo = '';
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(20000), headers: { 'User-Agent': 'Mozilla/5.0 (compatible; revision-de-enlaces)' } });
      await r.body?.cancel();
      if (r.ok) return ['bien'];
      // Estas webs no dejan pasar a los robots: no quiere decir que estén rotas
      if ([401, 403, 405, 429, 999].includes(r.status)) return ['duda', r.status];
      ultimo = 'error ' + r.status;
    } catch (e) { ultimo = e.name === 'TimeoutError' ? 'no contesta' : 'no se puede abrir'; }
    await new Promise((s) => setTimeout(s, 1500));
  }
  return ['mal', ultimo];
}

const problemas = [];
const resultados = await Promise.all([...enlaces].map(async ([url, donde]) => [url, donde, ...(await probar(url))]));
for (const [url, donde, estado, detalle] of resultados) {
  console.log(`${{ bien: 'Bien ', duda: 'Duda ', mal: 'ROTO ' }[estado]} ${url}${detalle ? ` (${detalle})` : ''}`);
  if (estado === 'mal') problemas.push(`**${donde.join(', ')}**: ${url} (${detalle})`);
}
for (const c of formacion) {
  if (!c.caduca) continue;
  const dias = Math.ceil((new Date(c.caduca) - Date.now()) / 864e5);
  if (dias <= 30) problemas.push(`**${c.nombre}** ${dias < 0 ? 'ha caducado' : `caduca en ${dias} días`}. Renuévalo o quítalo de contenido/formacion.json.`);
}
if (problemas.length) {
  console.log('\nHay que mirar:\n- ' + problemas.join('\n- '));
  if (process.env.INFORME) appendFileSync(process.env.INFORME, 'La revisión semanal ha encontrado esto:\n\n- ' + problemas.join('\n- ') + '\n');
  process.exit(1);
}
console.log('\nTodo sigue en su sitio.');
