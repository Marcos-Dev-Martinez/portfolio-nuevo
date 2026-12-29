// Prepara las fotos: de cada captura saca varios tamaños en WebP para que un
// móvil no se baje la de un ordenador, y una versión para compartir en redes.
import sharp from 'sharp';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, basename, extname } from 'node:path';
import { esc } from './markdown.mjs';

const ANCHOS = [480, 800, 1200, 1600];
const VERSION = 1; // súbelo si cambias los tamaños o la calidad

export async function prepararImagenes(raiz, dist, archivos) {
  const cache = join(raiz, 'node_modules/.cache/fotos');
  mkdirSync(cache, { recursive: true });
  mkdirSync(join(dist, 'a'), { recursive: true });
  const lista = {};

  const sacar = async (origen, bytes, clave, hacer, ext) => {
    const h = createHash('sha256').update(bytes).update(clave + VERSION).digest('hex').slice(0, 10);
    const nombre = `${basename(origen, extname(origen))}-${clave}.${h}.${ext}`;
    const guardada = join(cache, nombre);
    if (!existsSync(guardada)) writeFileSync(guardada, await hacer(sharp(bytes)).toBuffer());
    writeFileSync(join(dist, 'a', nombre), readFileSync(guardada));
    return '/a/' + nombre;
  };

  await Promise.all([...new Set(archivos)].map(async (f) => {
    const origen = join(raiz, 'imagenes', f);
    if (!existsSync(origen)) throw new Error(`no encuentro imagenes/${f}`);
    const bytes = readFileSync(origen);
    const { width, height } = await sharp(bytes).metadata();
    const anchos = [...new Set([...ANCHOS.filter((x) => x < width), Math.min(width, 1600)])];
    const tamanos = await Promise.all(anchos.map(async (x) => [x, await sacar(f, bytes, String(x), (s) => s.resize(x).webp({ quality: 80, effort: 5 }), 'webp')]));
    lista[f] = {
      width, height, tamanos,
      redes: f.startsWith('proyectos/') && width > height ? await sacar(f, bytes, 'redes', (s) => s.resize(1200, 630, { fit: 'cover', position: 'top' }).jpeg({ quality: 82, mozjpeg: true }), 'jpg') : null,
    };
  }));
  return lista;
}

export const etiquetaImg = (lista) => (archivo, alt, sizes, { eager = false } = {}) => {
  const i = lista['proyectos/' + archivo] || lista[archivo];
  if (!i) throw new Error(`no encuentro la imagen ${archivo}`);
  const medio = (i.tamanos.find(([x]) => x >= 800) || i.tamanos.at(-1))[1];
  return `<img src="${medio}" srcset="${i.tamanos.map(([x, u]) => `${u} ${x}w`).join(', ')}" sizes="${sizes}" width="${i.width}" height="${i.height}" alt="${esc(alt)}"${alt ? '' : ' data-adorno'}${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async">`;
};
