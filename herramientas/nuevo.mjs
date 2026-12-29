// Crea la página de un proyecto nuevo a partir de la plantilla:
//   npm run nuevo -- "Nombre del proyecto"
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { slug } from './markdown.mjs';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const nombre = process.argv.slice(2).join(' ').trim();
if (!nombre || !slug(nombre)) {
  console.error('Dime el nombre:  npm run nuevo -- "Nombre del proyecto"');
  process.exit(1);
}
const s = slug(nombre);
const archivo = join(raiz, 'contenido/proyectos', s + '.md');
if (existsSync(archivo)) {
  console.error(`Ya existe contenido/proyectos/${s}.md`);
  process.exit(1);
}
const fecha = new Date().toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });
writeFileSync(archivo, readFileSync(join(raiz, 'contenido/proyectos/_plantilla.md'), 'utf8')
  .replace('titulo: Nombre del proyecto', 'titulo: ' + nombre)
  .replace('corto: Nombre corto', 'corto: ' + nombre)
  .replace(/^fecha: .*$/m, 'fecha: ' + fecha[0].toUpperCase() + fecha.slice(1))
  .replace(/^imagen: .*$/m, `imagen: ${s}.webp`));
console.log(`Hecho: contenido/proyectos/${s}.md

Ahora:
  1. Guarda una captura en imagenes/proyectos/${s}.webp (también vale .png o .jpg si cambias el nombre en el archivo).
  2. Rellena los datos y el texto.
  3. Borra la línea «borrador: sí» cuando quieras que se vea.
`);
