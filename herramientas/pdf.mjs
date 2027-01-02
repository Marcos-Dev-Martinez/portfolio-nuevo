// Hace los PDF con el Chrome o el Edge de tu ordenador:
//   npm run pdf    los de contenido/resueltos/
//   npm run cv     el currículum, que está en plantillas/cv.html
// Los de ejercicios hace falta repetirlos si cambias un ejercicio. Si se te olvida, «npm run
// revisar» lo dice, porque cada PDF tiene apuntada la huella de lo que lleva.
import { writeFileSync, readFileSync, existsSync, mkdtempSync, rmSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { tmpdir } from 'node:os';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import sharp from 'sharp';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const HUELLAS = join(raiz, 'publico/pdf/huellas.json');
export const leerHuellas = () => (existsSync(HUELLAS) ? JSON.parse(readFileSync(HUELLAS, 'utf8')) : {});
export const huella = (r) => createHash('sha256').update(JSON.stringify([r.titulo, r.cuerpo])).digest('hex').slice(0, 16);

const NAVEGADORES = [
  process.env.NAVEGADOR,
  ...[process.env.ProgramFiles, process.env['ProgramFiles(x86)'], process.env.LOCALAPPDATA].filter(Boolean).flatMap((p) => [join(p, 'Google/Chrome/Application/chrome.exe'), join(p, 'Microsoft/Edge/Application/msedge.exe')]),
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium',
];

const fuente = (f) => pathToFileURL(join(raiz, 'publico/fuentes', f)).href;

function imprimir(hoja, pdf) {
  const navegador = NAVEGADORES.find((n) => n && existsSync(n));
  if (!navegador) throw new Error('No encuentro ni Chrome ni Edge. Di dónde está con la variable NAVEGADOR.');
  const carpeta = mkdtempSync(join(tmpdir(), 'pdf-'));
  const html = join(carpeta, 'hoja.html');
  writeFileSync(html, hoja);
  execFileSync(navegador, ['--headless=new', '--disable-gpu', `--user-data-dir=${join(carpeta, 'perfil')}`, '--allow-file-access-from-files', '--no-pdf-header-footer', `--print-to-pdf=${pdf}`, pathToFileURL(html).href], { stdio: 'ignore', timeout: 60000 });
  rmSync(carpeta, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 });
  return Math.round(statSync(pdf).size / 1024);
}

async function curriculum() {
  const dibujo = await sharp(join(raiz, 'imagenes/formas/codigo.webp')).resize(560).png({ palette: true }).toBuffer();
  const hoja = readFileSync(join(raiz, 'plantillas/cv.html'), 'utf8')
    .replace('FUENTE_TITULOS', fuente('saira-condensed-800.woff2')).replace('FUENTE_TEXTO', fuente('overpass-400.woff2')).replace('FUENTE_NEGRITA', fuente('overpass-700.woff2'))
    .replace('COLORES', readFileSync(join(raiz, 'publico/css/colores.css'), 'utf8'))
    .replace('DIBUJO', 'data:image/png;base64,' + dibujo.toString('base64'));
  console.log(`publico/cv/cv-marcos-martinez.pdf: ${imprimir(hoja, join(raiz, 'publico/cv/cv-marcos-martinez.pdf'))} KB`);
}

async function ejercicios() {
  const { leerContenido } = await import('./contenido.mjs');
  const { resueltosPdf } = await import('../plantillas/resueltos-pdf.mjs');
  const { default: ajustes } = await import('../ajustes.js');
  const huellas = leerHuellas();
  for (const r of leerContenido(raiz, { sinPdf: true }).resueltos) {
    const kb = imprimir(resueltosPdf(r, { nombre: ajustes.nombre, url: ajustes.url.replace(/\/+$/, ''), fuentes: { titulos: fuente('saira-condensed-800.woff2'), texto: fuente('overpass-variable.woff2') } }), join(raiz, 'publico', r.pdf));
    huellas[r.id] = huella(r);
    console.log(`publico${r.pdf}: ${r.ejercicios.length} ejercicios, ${kb} KB`);
  }
  writeFileSync(HUELLAS, JSON.stringify(huellas, null, 2) + '\n');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) Promise.resolve().then(process.argv[2] === 'cv' ? curriculum : ejercicios).catch((e) => { console.error(e.message); process.exit(1); });
