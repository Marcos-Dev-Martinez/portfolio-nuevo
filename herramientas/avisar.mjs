// Avisa a Bing de las páginas que han cambiado, con IndexNow. Lo ejecuta
// GitHub con cada push (.github/workflows/avisar.yml):
//   node herramientas/avisar.mjs <dist de antes> <dist de ahora>
// Compara las dos webs, espera a que la nueva esté publicada y manda las
// direcciones. Sin la de antes, las manda todas. Google no usa IndexNow: a ese
// le vale el mapa del sitio.
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import ajustes from '../ajustes.js';

const [antes, ahora = 'dist'] = process.argv.slice(2);
const web = (process.env.WEB || ajustes.url).replace(/\/+$/, ''); // WEB e INDEXNOW: para probarlo sin avisar a nadie
const destino = process.env.INDEXNOW || 'https://api.indexnow.org/indexnow';
const espera = Number(process.env.ESPERA || 20), intentos = 45; // 15 minutos
const sha = process.env.GITHUB_SHA;
if (!ajustes.url || !ajustes.indexNow) { console.log('Sin dominio o sin clave de IndexNow en ajustes.js: no se avisa a nadie.'); process.exit(0); }

// De cada página cuenta lo que lee un buscador: título, descripción y contenido. Ni el
// pie, que lleva la fecha, ni las huellas de los archivos de /a/
function paginas(dist) {
  const mapa = join(dist, 'sitemap.xml');
  if (!existsSync(mapa)) return new Map();
  return new Map([...readFileSync(mapa, 'utf8').matchAll(/<loc>https:\/\/[^/<]+([^<]*)<\/loc>/g)].map(([, ruta]) => {
    const html = readFileSync(join(dist, ruta, 'index.html'), 'utf8');
    const partes = [/<title>[^<]*/, /<meta name="description"[^>]*>/, /<main[\s\S]*<\/main>/].map((re) => html.match(re)?.[0] || '');
    return [ruta, partes.join('\n').replace(/(\/a\/[^"'\s]+?)\.[0-9a-f]{10}\./g, '$1.')];
  }));
}

const nuevas = paginas(ahora);
// Si la web de antes todavía no avisaba, Bing no sabe nada de ella: van todas
const viejas = antes && existsSync(join(antes, 'version.txt')) ? paginas(antes) : new Map();
const rutas = [...[...nuevas].filter(([r, t]) => viejas.get(r) !== t).map(([r]) => r), ...[...viejas.keys()].filter((r) => !nuevas.has(r))];
if (!rutas.length) { console.log('Ninguna página ha cambiado para los buscadores: no hace falta avisar.'); process.exit(0); }

// ¿Está ya en línea este commit, o uno posterior?
function publicado(v) {
  if (v === sha) return true;
  if (!/^[0-9a-f]{40}$/.test(v)) return false;
  try {
    execFileSync('git', ['fetch', '--quiet', 'origin'], { stdio: 'ignore' });
    execFileSync('git', ['merge-base', '--is-ancestor', sha, v], { stdio: 'ignore' });
    return true;
  } catch { return false; }
}
let listo = false, visto = '';
for (let i = 0; i < intentos && !listo; i++) {
  if (i) await new Promise((r) => setTimeout(r, espera * 1000));
  try {
    const r = await fetch(`${web}/version.txt?${Date.now()}`, { signal: AbortSignal.timeout(15000) });
    visto = r.ok ? (await r.text()).trim() : `respuesta ${r.status}`;
    listo = r.ok && publicado(visto);
  } catch (e) { visto = e.message; }
}
if (!listo) { console.error(`La web nueva no ha salido en ${Math.round((espera * intentos) / 60)} minutos, así que no aviso a Bing. Mira en Cloudflare si falló al publicarse. Lo último que he visto en version.txt: ${visto.slice(0, 80)}`); process.exit(1); }

const host = new URL(ajustes.url).host;
const r = await fetch(destino, {
  method: 'POST', headers: { 'content-type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host, key: ajustes.indexNow, keyLocation: `https://${host}/${ajustes.indexNow}.txt`, urlList: rutas.map((x) => `https://${host}${x}`) }),
});
console.log(`Páginas que han cambiado: ${rutas.length}\n  ${rutas.join('\n  ')}\nRespuesta de IndexNow: ${r.status}`);
if (r.status !== 200 && r.status !== 202) { console.error({ 403: 'No acepta la clave: mira si se abre el archivo de la clave en la web.', 422: 'Alguna dirección no es de este dominio.', 429: 'Demasiados avisos seguidos. En el próximo cambio irá solo.' }[r.status] || (await r.text()).slice(0, 300)); process.exit(1); }
console.log(r.status === 202 ? 'Recibido. Falta que compruebe la clave, que lo hace él solo.' : 'Recibido.');
