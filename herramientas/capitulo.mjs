// Crea un capítulo del blog a partir de la plantilla:
//   npm run capitulo -- "Título del capítulo"
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { slug } from './markdown.mjs';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const titulo = process.argv.slice(2).join(' ').trim();
if (!titulo || !slug(titulo)) {
  console.error('Dime el título:  npm run capitulo -- "Título del capítulo"');
  process.exit(1);
}
const s = slug(titulo);
const archivo = join(raiz, 'contenido/blog', s + '.md');
if (existsSync(archivo)) {
  console.error(`Ya existe contenido/blog/${s}.md`);
  process.exit(1);
}
const hoy = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Madrid' }); // 2026-12-31
writeFileSync(archivo, readFileSync(join(raiz, 'contenido/blog/_plantilla.md'), 'utf8')
  .replace('titulo: Título del capítulo', 'titulo: ' + titulo)
  .replace(/^fecha: .*$/m, 'fecha: ' + hoy));
console.log(`Hecho: contenido/blog/${s}.md

Ahora:
  1. Rellena los datos y el texto. Con «npm run dev» lo ves aunque sea un borrador.
  2. Borra la línea «borrador: sí» cuando quieras publicarlo.
`);
