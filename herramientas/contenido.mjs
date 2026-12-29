// Lee contenido/ y comprueba que no falte nada. Si algo está mal, para la
// publicación y dice en qué archivo y qué hay que arreglar.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, basename } from 'node:path';
import { leerAbrir } from './markdown.mjs';

const OBLIGATORIOS = ['titulo', 'linea', 'orden', 'tipo', 'fecha', 'con', 'resumen', 'encorto'];
const CONOCIDOS = [...OBLIGATORIOS, 'corto', 'como', 'imagen', 'alt', 'web', 'boton', 'codigo', 'buscador', 'descripcion', 'borrador'];

export function leerContenido(raiz) {
  const carpeta = join(raiz, 'contenido');
  const json = (f) => JSON.parse(readFileSync(join(carpeta, f), 'utf8'));
  const lineas = json('lineas.json');
  const formacion = json('formacion.json');
  const errores = [];
  const proyectos = [];

  for (const f of readdirSync(join(carpeta, 'proyectos')).filter((f) => f.endsWith('.md') && !f.startsWith('_'))) {
    const falla = (m) => errores.push(`contenido/proyectos/${f}: ${m}`);
    const texto = readFileSync(join(carpeta, 'proyectos', f), 'utf8').replace(/^\uFEFF/, '').replace(/\r/g, '');
    const m = texto.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
    if (!m) { falla('tiene que empezar con los datos entre dos líneas de ---'); continue; }
    const p = { slug: basename(f, '.md'), cuerpo: m[2] };
    for (const l of m[1].split('\n').filter((l) => l.trim())) {
      const i = l.indexOf(':');
      const k = l.slice(0, i).trim();
      if (i < 1 || !CONOCIDOS.includes(k)) { falla(`no conozco el dato «${l.slice(0, 40)}»`); continue; }
      p[k] = l.slice(i + 1).trim();
    }
    if (/^s[ií]$/i.test(p.borrador || '')) continue;
    for (const k of OBLIGATORIOS) if (!p[k]) falla(`falta «${k}:»`);
    if (!/^[a-z0-9-]+$/.test(p.slug)) falla('el nombre del archivo solo puede llevar minúsculas sin tilde, números y guiones');
    if (p.linea && !lineas.some((l) => l.id === p.linea && !l.centro)) falla(`la línea «${p.linea}» no existe. Vale: ${lineas.filter((l) => !l.centro).map((l) => l.id).join(', ')}`);
    if (p.imagen && !existsSync(join(raiz, 'imagenes/proyectos', p.imagen))) falla(`no encuentro imagenes/proyectos/${p.imagen}`);
    if (p.imagen && !p.alt) falla('falta «alt:», que explica qué se ve en la imagen');
    for (const k of ['web', 'codigo']) if (p[k] && !/^https:\/\/[^\s/]+\.[^\s/]+/.test(p[k])) falla(`«${k}:» tiene que ser una dirección completa que empiece por https://`);
    const abrir = p.cuerpo.match(/^:::abrir.*\n([\s\S]*?)\n:::/m);
    if (abrir) try { p.abrir = leerAbrir(abrir[1].split('\n').filter((l) => l.trim())); } catch (e) { falla(e.message); }
    if (!p.web && !p.codigo && !p.abrir) falla('hace falta «web:», «codigo:» o un bloque «:::abrir»');
    if (p.web && !p.boton) p.boton = 'Ver web';
    if (p.resumen?.length > 160) falla(`«resumen:» tiene ${p.resumen.length} letras y el máximo son 160`);
    if (p.buscador?.length > 50) falla(`«buscador:» tiene ${p.buscador.length} letras y el máximo son 50`);
    if (p.descripcion && (p.descripcion.length < 70 || p.descripcion.length > 160)) falla(`«descripcion:» tiene ${p.descripcion.length} letras y tiene que tener entre 70 y 160`);
    p.orden = Number(p.orden);
    if (!Number.isFinite(p.orden)) falla('«orden:» tiene que ser un número');
    p.corto ||= p.titulo;
    p.con = (p.con || '').split(',').map((s) => s.trim()).filter(Boolean);
    proyectos.push(p);
  }

  for (const c of formacion) for (const k of ['nombre', 'centro', 'fecha', 'detalle']) if (!c[k]) errores.push(`contenido/formacion.json: a «${c.nombre || '?'}» le falta «${k}»`);
  if (errores.length) throw new Error('Hay cosas que arreglar:\n  - ' + errores.join('\n  - '));

  for (const l of lineas) {
    l.proyectos = proyectos.filter((p) => p.linea === l.id).sort((a, b) => a.orden - b.orden || a.titulo.localeCompare(b.titulo, 'es'));
  }
  return { sobre: json('sobre-mi.json'), lineas: lineas.filter((l) => l.centro || l.proyectos.length), formacion, proyectos: lineas.flatMap((l) => l.proyectos) };
}
