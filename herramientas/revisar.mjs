// Revisa la web construida antes de publicarla:  npm run revisar
// Enlaces internos rotos, fotos sin descripción, títulos, textos para
// buscadores, colores sin contraste y colores fuera de su archivo.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { leerContenido } from './contenido.mjs';
import { huella, leerHuellas } from './pdf.mjs';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(raiz, 'dist');
if (!existsSync(join(dist, 'index.html'))) { console.error('Primero construye la web:  npm run build'); process.exit(1); }
const errores = [], avisos = [];
const juntar = (lista) => {
  const m = new Map();
  for (const t of lista) {
    const [, donde, que] = t.match(/^(\S+): (.*)$/);
    m.set(que, [...(m.get(que) || []), donde]);
  }
  return [...m].map(([que, donde]) => `${donde.length > 3 ? `${donde.length} páginas` : donde.join(', ')}: ${que}`);
};

// ── Páginas ──
const paginas = readdirSync(dist, { recursive: true }).map(String).filter((f) => f.endsWith('.html'));
const html = Object.fromEntries(paginas.map((f) => [f.replaceAll('\\', '/'), readFileSync(join(dist, f), 'utf8')]));
const ids = (h) => new Set([...h.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
const titulos = new Map(), descripciones = new Map();

for (const [f, h] of Object.entries(html)) {
  const mal = (t) => errores.push(`${f}: ${t}`);
  const visible = h.replace(/<template>[\s\S]*?<\/template>/g, '');

  const h1 = [...visible.matchAll(/<h1[\s>]/g)].length;
  if (h1 !== 1) mal(`tiene ${h1} títulos principales (h1) y tiene que haber uno`);
  let antes = 0;
  for (const [, n] of visible.matchAll(/<h([1-6])[\s>]/g)) {
    if (antes && Number(n) > antes + 1) mal(`salta de un título h${antes} a un h${n}`);
    antes = Number(n);
  }

  const titulo = h.match(/<title>([^<]*)/)?.[1] || '';
  const desc = h.match(/<meta name="description" content="([^"]*)/)?.[1] || '';
  if (!titulo) mal('no tiene título');
  if (titulos.has(titulo)) mal(`tiene el mismo título que ${titulos.get(titulo)}`);
  titulos.set(titulo, f);
  if (!desc) mal('no tiene descripción');
  if (desc && descripciones.has(desc)) mal(`tiene la misma descripción que ${descripciones.get(desc)}`);
  descripciones.set(desc, f);
  if (titulo.length > 70) avisos.push(`${f}: el título tiene ${titulo.length} letras; Google lo cortará`);
  for (const [, datos] of h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try { if (JSON.parse(datos)['@context'] !== 'https://schema.org') mal('los datos para buscadores no son de schema.org'); } catch { mal('los datos para buscadores están mal escritos'); }
  }
  if (desc.length > 170) avisos.push(`${f}: la descripción tiene ${desc.length} letras; Google la cortará`);

  const vistos = new Set();
  for (const [, id] of visible.matchAll(/\sid="([^"]+)"/g)) {
    if (vistos.has(id)) mal(`el id «${id}» está repetido`);
    vistos.add(id);
  }
  for (const [img] of h.matchAll(/<img[^>]*>/g)) if (!/\salt="[^"]+"/.test(img) && !/\sdata-adorno/.test(img)) mal(`hay una foto sin descripción: ${img.slice(0, 80)}`);

  for (const [, url] of h.matchAll(/\s(?:href|src)="(\/[^"]*|#[^"]*)"/g)) {
    const [ruta, ancla] = url.split('#');
    const destino = !ruta ? f : ruta.endsWith('/') ? ruta.slice(1) + 'index.html' : ruta.slice(1);
    if (!existsSync(join(dist, destino))) { mal(`el enlace ${url} no lleva a ningún sitio`); continue; }
    if (ancla && html[destino] && !ids(html[destino]).has(ancla)) mal(`el enlace ${url} apunta a un apartado que no existe`);
  }
  for (const [, conjunto] of h.matchAll(/srcset="([^"]+)"/g)) for (const u of conjunto.split(',')) if (!existsSync(join(dist, u.trim().split(' ')[0]))) mal(`falta la foto ${u.trim()}`);
  if (/href="https?:\/\/["/]/.test(h)) mal('hay un enlace a medias');
}

// ── Colores ──
const css = readFileSync(join(raiz, 'publico/css/colores.css'), 'utf8');
const color = Object.fromEntries([...css.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})\b/gi)].map((m) => [m[1], m[2]]));
const luz = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contraste = (a, b) => { const [x, y] = [luz(a), luz(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
const parejas = [['tinta', 'fondo'], ['suave', 'fondo'], ['resalte', 'fondo'], ['tinta', 'panel'], ['suave', 'panel'], ['resalte', 'panel'], ['bien', 'fondo'], ['mal', 'fondo'], ['sobre-principal', 'principal'], ['sobre-noche', 'noche'], ['resalte-noche', 'noche'],
  ...['webs', 'ia', 'generadores', 'formacion'].map((l) => ['sobre-' + l, l])];
for (const [texto, fondo] of parejas) {
  if (!color[texto] || !color[fondo]) { errores.push(`colores.css: falta --${color[texto] ? fondo : texto}, o no tiene el formato #RRGGBB`); continue; }
  const c = contraste(color[texto], color[fondo]);
  if (c < 4.5) errores.push(`colores.css: el texto --${texto} (${color[texto]}) sobre --${fondo} (${color[fondo]}) tiene un contraste de ${c.toFixed(1)} y hace falta 4,5`);
}
for (const f of ['base.css', 'inicio.css', 'proyecto.css', 'blog.css', 'generadores.css']) {
  const sueltos = readFileSync(join(raiz, 'publico/css', f), 'utf8').match(/#(?:[0-9a-f]{6}|[0-9a-f]{3})\b(?!\w)/gi)?.filter((c) => c.toUpperCase() !== '#FFF');
  if (sueltos?.length) avisos.push(`${f}: hay colores fuera de colores.css: ${[...new Set(sueltos)].join(', ')}`);
}

// ── PDF ──
for (const r of leerContenido(raiz).resueltos) if (huella(r) !== leerHuellas()[r.id]) errores.push(`contenido/resueltos/${r.id}.md: el PDF lleva los ejercicios de antes. Hazlo otra vez con «npm run pdf»`);

// ── Resultado ──
for (const a of juntar(avisos)) console.log('Aviso  ' + a);
for (const e of juntar(errores)) console.log('Error  ' + e);
console.log(errores.length ? '\nArregla lo de arriba y vuelve a probar.' : `Todo bien: ${paginas.length} páginas revisadas.`);
process.exit(errores.length ? 1 : 0);
