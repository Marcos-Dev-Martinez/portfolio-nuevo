// Lee contenido/ y comprueba que no falte nada. Si algo está mal, para la
// publicación y dice en qué archivo y qué hay que arreglar.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, basename } from 'node:path';
import { leerAbrir, leerOpiniones } from './markdown.mjs';
import { resolver } from './vlsm.mjs';

const datos = (cabecera) => cabecera.split('\n').filter((l) => l.trim()).map((l) => { const i = l.indexOf(':'); return [i < 1 ? '' : l.slice(0, i).trim(), l.slice(i + 1).trim(), l]; });

const hoy = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Madrid' }); // como 2026-12-30
const noEsFecha = (f) => f && (!/^\d{4}-\d{2}-\d{2}$/.test(f) || Number.isNaN(Date.parse(f)));

const OBLIGATORIOS = ['titulo', 'linea', 'orden', 'tipo', 'fecha', 'con', 'resumen', 'encorto'];
const CONOCIDOS = [...OBLIGATORIOS, 'corto', 'como', 'imagen', 'alt', 'web', 'boton', 'codigo', 'buscador', 'descripcion', 'cambiado', 'borrador'];

const DE_CAPITULO = ['titulo', 'tema', 'fecha', 'para', 'resumen', 'encorto', 'descripcion'];

export function leerContenido(raiz, { borradores = false, sinPdf = false } = {}) {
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
    for (const [k, valor, l] of datos(m[1])) {
      if (!CONOCIDOS.includes(k)) { falla(`no conozco el dato «${l.slice(0, 40)}»`); continue; }
      p[k] = valor;
    }
    if (/^s[ií]$/i.test(p.borrador || '')) continue;
    for (const k of OBLIGATORIOS) if (!p[k]) falla(`falta «${k}:»`);
    if (!/^[a-z0-9-]+$/.test(p.slug)) falla('el nombre del archivo solo puede llevar minúsculas sin tilde, números y guiones');
    if (p.linea && !lineas.some((l) => l.id === p.linea && !l.centro)) falla(`la línea «${p.linea}» no existe. Vale: ${lineas.filter((l) => !l.centro).map((l) => l.id).join(', ')}`);
    if (p.imagen && !existsSync(join(raiz, 'imagenes/proyectos', p.imagen))) falla(`no encuentro imagenes/proyectos/${p.imagen}`);
    if (p.imagen && !p.alt) falla('falta «alt:», que explica qué se ve en la imagen');
    for (const k of ['web', 'codigo']) if (p[k] && !/^https:\/\/[^\s/]+\.[^\s/]+/.test(p[k]) && !(k === 'web' && /^\/[a-z0-9/-]+\/$/.test(p[k]))) falla(`«${k}:» tiene que ser una dirección completa que empiece por https://${k === 'web' ? ', o una página de esta web, como /generadores/ipv4/' : ''}`);
    const abrir = p.cuerpo.match(/^:::abrir.*\n([\s\S]*?)\n:::/m);
    if (abrir) try { p.abrir = leerAbrir(abrir[1].split('\n').filter((l) => l.trim())); } catch (e) { falla(e.message); }
    if (!p.web && !p.codigo && !p.abrir) falla('hace falta «web:», «codigo:» o un bloque «:::abrir»');
    if (p.web && !p.boton) p.boton = 'Ver web';
    if (p.resumen?.length > 160) falla(`«resumen:» tiene ${p.resumen.length} letras y el máximo son 160`);
    if (p.buscador?.length > 50) falla(`«buscador:» tiene ${p.buscador.length} letras y el máximo son 50`);
    if (p.descripcion && (p.descripcion.length < 70 || p.descripcion.length > 160)) falla(`«descripcion:» tiene ${p.descripcion.length} letras y tiene que tener entre 70 y 160`);
    if (noEsFecha(p.cambiado)) falla('«cambiado:» se escribe así: 2026-12-30');
    p.orden = Number(p.orden);
    if (!Number.isFinite(p.orden)) falla('«orden:» tiene que ser un número');
    p.corto ||= p.titulo;
    p.con = (p.con || '').split(',').map((s) => s.trim()).filter(Boolean);
    proyectos.push(p);
  }

  // Generadores de ejercicios: el texto aquí, las casillas en plantillas/generadores/
  const generadores = [];
  for (const f of readdirSync(join(carpeta, 'generadores')).filter((f) => f.endsWith('.md'))) {
    const falla = (m) => errores.push(`contenido/generadores/${f}: ${m}`);
    const m = readFileSync(join(carpeta, 'generadores', f), 'utf8').replace(/^\uFEFF/, '').replace(/\r/g, '').match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
    if (!m) { falla('tiene que empezar con los datos entre dos líneas de ---'); continue; }
    const id = basename(f, '.md');
    const g = { id, ruta: `/generadores/${id}/`, cuerpo: m[2], ...Object.fromEntries(datos(m[1])) };
    for (const k of ['titulo', 'corto', 'orden', 'proyecto', 'buscador', 'descripcion', 'entrada']) if (!g[k]) falla(`falta «${k}:»`);
    if (g.buscador?.length > 50) falla(`«buscador:» tiene ${g.buscador.length} letras y el máximo son 50`);
    if (g.descripcion && (g.descripcion.length < 70 || g.descripcion.length > 160)) falla(`«descripcion:» tiene ${g.descripcion.length} letras y tiene que tener entre 70 y 160`);
    if (noEsFecha(g.cambiado)) falla('«cambiado:» se escribe así: 2026-12-30');
    if (!proyectos.some((p) => p.slug === g.proyecto)) falla(`no existe el proyecto «${g.proyecto}»`);
    const casillas = join(raiz, 'plantillas/generadores', id + '.html');
    if (!existsSync(casillas)) falla(`falta plantillas/generadores/${id}.html`);
    else g.html = readFileSync(casillas, 'utf8').replace(/\r/g, '').trim();
    if (!existsSync(join(raiz, 'publico/js', `gen-${id}.js`))) falla(`falta publico/js/gen-${id}.js`);
    generadores.push(g);
  }
  generadores.sort((a, b) => a.orden - b.orden);

  // Ejercicios resueltos: uno por generador, con su mismo nombre. Aquí solo van
  // los enunciados; las soluciones las calcula la web (herramientas/vlsm.mjs)
  const resueltos = [];
  for (const f of readdirSync(join(carpeta, 'resueltos')).filter((f) => f.endsWith('.md'))) {
    const falla = (m) => errores.push(`contenido/resueltos/${f}: ${m}`);
    const m = readFileSync(join(carpeta, 'resueltos', f), 'utf8').replace(/^\uFEFF/, '').replace(/\r/g, '').match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
    if (!m) { falla('tiene que empezar con los datos entre dos líneas de ---'); continue; }
    const id = basename(f, '.md');
    const r = { id, generador: generadores.find((g) => g.id === id), pdf: `/pdf/ejercicios-${id}-resueltos.pdf`, cuerpo: m[2], ejercicios: [] };
    if (!r.generador) { falla(`no hay ningún generador que se llame «${id}»`); continue; }
    r.ruta = r.generador.ruta + 'resueltos/';
    for (const [, cabecera, dentro] of m[2].matchAll(/^:::vlsm (.*)\n([\s\S]*?)\n:::/gm)) {
      try { r.ejercicios.push(resolver(cabecera, dentro.split('\n').map((l) => l.trim()).filter(Boolean))); } catch (e) { falla(e.message); }
    }
    for (const [k, v] of datos(m[1])) r[k] = v.replace('{n}', r.ejercicios.length); // {n}: cuántos hay
    for (const k of ['titulo', 'buscador', 'descripcion', 'entrada']) if (!r[k]) falla(`falta «${k}:»`);
    if (r.buscador?.length > 50) falla(`«buscador:» tiene ${r.buscador.length} letras y el máximo son 50`);
    if (r.descripcion && (r.descripcion.length < 70 || r.descripcion.length > 160)) falla(`«descripcion:» tiene ${r.descripcion.length} letras y tiene que tener entre 70 y 160`);
    if (noEsFecha(r.cambiado)) falla('«cambiado:» se escribe así: 2026-12-30');
    if (!sinPdf && !existsSync(join(raiz, 'publico', r.pdf))) falla(`falta publico${r.pdf}. Se hace con «npm run pdf»`);
    r.generador.resueltos = r;
    resueltos.push(r);
  }

  // Blog: un archivo por capítulo. Van por fecha, y el número sale solo.
  const temas = json('temas.json');
  const capitulos = [];
  const carpetaBlog = join(carpeta, 'blog');
  for (const f of existsSync(carpetaBlog) ? readdirSync(carpetaBlog).filter((f) => f.endsWith('.md') && !f.startsWith('_')) : []) {
    const falla = (m) => errores.push(`contenido/blog/${f}: ${m}`);
    const m = readFileSync(join(carpetaBlog, f), 'utf8').replace(/^\uFEFF/, '').replace(/\r/g, '').match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
    if (!m) { falla('tiene que empezar con los datos entre dos líneas de ---'); continue; }
    const slug = basename(f, '.md');
    const c = { slug, ruta: `/por-mi-cuenta/${slug}/`, cuerpo: m[2] };
    for (const [k, valor, l] of datos(m[1])) {
      if (![...DE_CAPITULO, 'buscador', 'visual', 'cambiado', 'borrador'].includes(k)) { falla(`no conozco el dato «${l.slice(0, 40)}»`); continue; }
      c[k] = valor;
    }
    c.borrador = /^s[ií]$/i.test(c.borrador || '');
    if (c.borrador && !borradores) continue;
    for (const k of DE_CAPITULO) if (!c[k]) falla(`falta «${k}:»`);
    if (!/^[a-z0-9-]+$/.test(slug)) falla('el nombre del archivo solo puede llevar minúsculas sin tilde, números y guiones');
    for (const k of ['fecha', 'cambiado']) if (noEsFecha(c[k])) falla(`«${k}:» se escribe así: 2026-12-30`);
    if (!c.borrador && !noEsFecha(c.fecha) && c.fecha > hoy) falla(`la fecha (${c.fecha}) todavía no ha llegado. Cámbiala, o deja «borrador: sí» hasta ese día`);
    const tema = temas.find((t) => t.id === c.tema);
    if (!tema) falla(`el tema «${c.tema}» no existe. Vale: ${temas.map((t) => t.id).join(', ')}`);
    c.tema = tema;
    if (c.resumen?.length > 160) falla(`«resumen:» tiene ${c.resumen.length} letras y el máximo son 160`);
    if (c.buscador?.length > 50) falla(`«buscador:» tiene ${c.buscador.length} letras y el máximo son 50`);
    if (c.descripcion && (c.descripcion.length < 70 || c.descripcion.length > 160)) falla(`«descripcion:» tiene ${c.descripcion.length} letras y tiene que tener entre 70 y 160`);
    if (!c.borrador && /\[Marcos:/.test(c.cuerpo)) falla('queda algún hueco «[Marcos: …]» por escribir');
    if (c.visual && !/^(opiniones|bits (\d{1,3}\.){3}\d{1,3}\/\d{1,2}|marcador [^|]+ \d+( \| [^|]+ \d+)+)$/.test(c.visual)) falla('«visual:» puede ser «opiniones», «bits 192.168.10.77/26» o «marcador Claude 10841 | Marcos 4258»');
    if (c.visual === 'opiniones') {
      const b = c.cuerpo.match(/^:::opiniones.*\n([\s\S]*?)\n:::/m);
      if (!b) falla('«visual: opiniones» necesita un bloque «:::opiniones» en el texto');
      else try { c.opiniones = leerOpiniones(b[1].split('\n').filter((l) => l.trim())); } catch (e) { falla(e.message); }
    }
    if (!errores.length) c.fechaTexto = new Date(c.fecha + 'T12:00:00Z').toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Madrid' });
    capitulos.push(c);
  }
  // El más nuevo, primero
  capitulos.sort((a, b) => (b.fecha || '').localeCompare(a.fecha || '') || b.slug.localeCompare(a.slug));
  capitulos.forEach((c, i) => { c.n = capitulos.length - i; });

  for (const c of formacion) for (const k of ['nombre', 'centro', 'fecha', 'detalle']) if (!c[k]) errores.push(`contenido/formacion.json: a «${c.nombre || '?'}» le falta «${k}»`);
  if (errores.length) throw new Error('Hay cosas que arreglar:\n  - ' + errores.join('\n  - '));

  for (const l of lineas) {
    l.proyectos = proyectos.filter((p) => p.linea === l.id).sort((a, b) => a.orden - b.orden || a.titulo.localeCompare(b.titulo, 'es'));
  }
  return { capitulos, generadores, resueltos, sobre: json('sobre-mi.json'), lineas: lineas.filter((l) => l.centro || l.proyectos.length), formacion, proyectos: lineas.flatMap((l) => l.proyectos) };
}
