// Construye la web entera en dist/. Cloudflare lo ejecuta solo con cada push.
//   npm run build
import { readFileSync, writeFileSync, mkdirSync, rmSync, readdirSync, cpSync, existsSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';
import sharp from 'sharp';
import { leerContenido } from './contenido.mjs';
import { calcularMapa } from './mapa.mjs';
import { prepararImagenes, etiquetaImg } from './imagenes.mjs';
import { prepararLetras, imagenCapitulo } from './compartir.mjs';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const final = join(raiz, 'dist');
const dist = join(raiz, 'node_modules/.cache/dist'); // se monta aquí y al terminar se pasa a dist/
const leer = (...r) => readFileSync(join(raiz, ...r), 'utf8');
// De los SVG se usa solo el dibujo: los metadatos pesan más que el icono
const leerSvg = (...r) => leer(...r).replace(/<\?xml[^>]*>|<metadata[\s\S]*?<\/metadata>/g, '').trim();

// Pasa a dist/ solo lo que ha cambiado y quita lo que sobra. Así, si algo
// falla a medias, dist/ se queda como estaba.
function pasarADist() {
  const archivos = (d) => (existsSync(d) ? readdirSync(d, { recursive: true }).map(String).filter((f) => statSync(join(d, f)).isFile()) : []);
  const nuevos = archivos(dist);
  for (const f of nuevos) {
    const bytes = readFileSync(join(dist, f));
    if (existsSync(join(final, f)) && bytes.equals(readFileSync(join(final, f)))) continue;
    mkdirSync(dirname(join(final, f)), { recursive: true });
    writeFileSync(join(final, f), bytes);
  }
  const siguen = new Set(nuevos);
  for (const f of archivos(final)) if (!siguen.has(f)) rmSync(join(final, f));
}

// Mete varios PNG en un solo .ico, que es lo que piden algunos buscadores y navegadores
function unirIco(pngs) {
  const cabecera = Buffer.alloc(6 + 16 * pngs.length);
  cabecera.writeUInt16LE(1, 2);
  cabecera.writeUInt16LE(pngs.length, 4);
  let donde = cabecera.length;
  pngs.forEach(([t, png], i) => {
    const e = 6 + 16 * i;
    cabecera.writeUInt8(t, e);
    cabecera.writeUInt8(t, e + 1);
    cabecera.writeUInt16LE(1, e + 4);
    cabecera.writeUInt16LE(32, e + 6);
    cabecera.writeUInt32LE(png.length, e + 8);
    cabecera.writeUInt32LE(donde, e + 12);
    donde += png.length;
  });
  return Buffer.concat([cabecera, ...pngs.map(([, png]) => png)]);
}

export async function construir() {
  const inicioReloj = Date.now();
  const v = '?v=' + inicioReloj; // para que «npm run dev» vea los cambios en las plantillas
  const traer = (r) => import(pathToFileURL(join(raiz, r)).href + v);
  const ajustes = { ...(await traer('ajustes.js')).default };
  // Para probar sin tocar ajustes.js: GA=G-PRUEBA URL_WEB=https://ejemplo.es npm run build
  if (process.env.GA) ajustes.googleAnalytics = process.env.GA;
  if (process.env.URL_WEB) ajustes.url = process.env.URL_WEB;
  ajustes.url = ajustes.url.replace(/\/+$/, '');
  if (ajustes.url && !/^https:\/\/[^/]+$/.test(ajustes.url)) throw new Error('ajustes.js: «url» tiene que ser como https://marcosmartinezdev.com, sin nada detrás');
  if (ajustes.indexNow && !/^[a-zA-Z0-9-]{8,128}$/.test(ajustes.indexNow)) throw new Error('ajustes.js: «indexNow» tiene que tener entre 8 y 128 letras, números o guiones');
  if (ajustes.googleAnalytics && !/^G-[A-Z0-9]+$/.test(ajustes.googleAnalytics)) throw new Error('ajustes.js: «googleAnalytics» tiene que ser como G-XXXXXXXXXX');

  // Con BORRADORES=1, como hace «npm run dev», se ven también los capítulos sin publicar
  const { lineas, formacion, proyectos, generadores, resueltos: listaResueltos, capitulos, sobre } = leerContenido(raiz, { borradores: !!process.env.BORRADORES });
  const { inicio } = await traer('plantillas/inicio.mjs');
  const { proyecto, indice, noEncontrada } = await traer('plantillas/proyecto.mjs');
  const { generador, indiceGeneradores } = await traer('plantillas/generador.mjs');
  const { resueltos } = await traer('plantillas/resueltos.mjs');
  const { indiceBlog, capitulo, SECCION } = await traer('plantillas/blog.mjs');
  const { legales } = await traer('plantillas/legales.mjs');

  rmSync(dist, { recursive: true, force: true });
  mkdirSync(join(dist, 'a'), { recursive: true });

  const escribir = (ruta, texto) => {
    const f = join(dist, ruta);
    mkdirSync(dirname(f), { recursive: true });
    writeFileSync(f, texto);
  };
  // Los archivos de /a/ llevan una huella en el nombre: se pueden guardar un
  // año en el navegador, porque si cambian, cambia su nombre.
  const conHuella = (nombre, contenido) => {
    const [, base, ext] = nombre.match(/^(.*)\.([a-z0-9]+)$/);
    const u = `a/${base}.${createHash('sha256').update(contenido).digest('hex').slice(0, 10)}.${ext}`;
    writeFileSync(join(dist, u), contenido);
    return '/' + u;
  };

  // Puertos de cada línea
  for (const c of formacion) {
    if (c.caduca) c.caducaTexto = new Date(c.caduca + 'T12:00:00Z').toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Madrid' });
  }
  for (const l of lineas) {
    l.puertos = l.centro
      ? formacion.map((c, i) => ({ id: 'c-' + i, nombre: c.nombre, href: '#formacion', curso: c }))
      : l.proyectos.map((p) => ({ id: 'p-' + p.slug, nombre: p.corto, href: `/proyectos/${p.slug}/`, proyecto: p }));
  }
  const mapa = calcularMapa(lineas);
  const pct = (n, t) => +((n / t) * 100).toFixed(3) + '%';
  const cssMapa = `@media (min-width:1180px){.mapa{aspect-ratio:${mapa.ancho}/${mapa.alto}}.switch,.tablero>.ficha{top:${pct(mapa.yCentro, mapa.alto)};width:${pct(mapa.pantalla.ancho, mapa.ancho)};height:${pct(mapa.pantalla.alto, mapa.alto)}}
${mapa.puertos.map((p) => `.${p.id}{left:${pct(p.x, mapa.ancho)};top:${pct(p.y, mapa.alto)}}${p.junto ? `.${p.id}.${p.id}{width:${p.junto}%;margin-left:-${p.junto / 2}%}` : ''}`).join('')}
${mapa.rotulos.map((r) => `.${r.clase}{top:${pct(r.y, mapa.alto)};${r.lado === 'der' ? 'right' : 'left'}:2.8%}`).join('')}}`;

  // Fotos
  const enTexto = [...proyectos, ...capitulos].flatMap((p) => [...p.cuerpo.matchAll(/^:::imagen\s+(\S+)|^([\w-]+\.(?:webp|png|jpe?g))\s*\|/gm)].map((m) => m[1] || m[2]));
  const fotos = await prepararImagenes(raiz, dist, [...(ajustes.foto ? [ajustes.foto] : []), ...proyectos.filter((p) => p.imagen).map((p) => 'proyectos/' + p.imagen), ...enTexto.map((f) => 'proyectos/' + f)]);
  const img = etiquetaImg(fotos);

  // Tipografías, estilos y guiones
  const fuentes = { titulos: conHuella('saira-condensed-800.woff2', readFileSync(join(raiz, 'publico/fuentes/saira-condensed-800.woff2'))), texto: conHuella('overpass-variable.woff2', readFileSync(join(raiz, 'publico/fuentes/overpass-variable.woff2'))) };
  const colores = leer('publico/css/colores.css');
  const encoger = (css) => css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\n\s*/g, '\n').replace(/\n{2,}/g, '\n');
  const estilos = encoger([colores, ...['base', 'inicio', 'proyecto', 'blog'].map((n) => leer(`publico/css/${n}.css`)), cssMapa].join('\n')
    .replace('FUENTE_TITULOS', fuentes.titulos).replace('FUENTE_TEXTO', fuentes.texto));
  const js = {};
  for (const f of readdirSync(join(raiz, 'publico/js'))) js[f.replace('.js', '')] = conHuella(f, leer('publico/js', f));
  const color = (n) => colores.match(new RegExp(`--${n}:\\s*(#[0-9a-f]{6})`, 'i'))[1];
  // El icono y la imagen para compartir se dibujan con los colores de la web
  const pintar = (f) => leerSvg('publico/iconos', f).replace(/COLOR_([A-Z_]+)/g, (_, c) => color(c.toLowerCase().replaceAll('_', '-')));
  const icono = pintar('favicon.svg').replace(/<!--[\s\S]*?-->/g, '');
  const cuadrado = icono.replace('rx="14"', ''); // el móvil ya redondea las esquinas
  const holgado = cuadrado.replace('<g ', '<g transform="translate(32 32) scale(.74) translate(-32 -32)" '); // para los Android que recortan en círculo
  const aPng = (svg, t) => sharp(Buffer.from(svg), { density: Math.ceil((72 * t) / 64) }).resize(t, t).png().toBuffer();
  escribir('favicon.svg', icono);
  escribir('favicon.ico', unirIco(await Promise.all([16, 32, 48].map(async (t) => [t, await aPng(icono, t)]))));
  escribir('apple-touch-icon.png', await aPng(cuadrado, 180));
  escribir('icono-192.png', await aPng(icono, 192));
  escribir('icono-512.png', await aPng(icono, 512));
  escribir('icono-android.png', await aPng(holgado, 512));
  escribir('web.webmanifest', JSON.stringify({
    name: ajustes.nombre, short_name: ajustes.nombre.split(' ')[0], lang: 'es', start_url: '/', display: 'browser',
    background_color: color('fondo'), theme_color: color('fondo'),
    icons: [['icono-192.png', 192], ['icono-512.png', 512], ['icono-android.png', 512, 'maskable']].map(([f, t, purpose = 'any']) => ({ src: '/' + f, sizes: `${t}x${t}`, type: 'image/png', purpose })),
  }));
  await sharp(Buffer.from(pintar('compartir.svg'))).png({ palette: true }).toFile(join(dist, 'compartir.png'));
  // Cada capítulo lleva la suya, con su título y el color de su tema
  const letras = prepararLetras(raiz);
  for (const c of capitulos) {
    c.og = conHuella(`capitulo-${c.slug}.png`, await imagenCapitulo(letras, {
      titulo: c.titulo, rotulo: `${SECCION.nombre} · ${c.tema.nombre}`, firma: ajustes.nombre,
      fondo: color(c.tema.linea), texto: color('sobre-' + c.tema.linea), noche: color('noche'), sobreNoche: color('sobre-noche'),
    }));
  }
  for (const f of readdirSync(join(raiz, 'publico/fuentes')).filter((f) => f.endsWith('.txt'))) cpSync(join(raiz, 'publico/fuentes', f), join(dist, 'licencias', f));
  cpSync(join(raiz, 'publico/cv/cv-marcos-martinez.pdf'), join(dist, 'cv-marcos-martinez.pdf'));
  cpSync(join(raiz, 'publico/logos/LICENCIA.txt'), join(dist, 'licencias/LICENCIA-Bootstrap-Icons.txt'));
  cpSync(join(raiz, 'publico/librerias/LICENCIA-sql.js.txt'), join(dist, 'licencias/LICENCIA-sql.js.txt'));

  const w = {
    ajustes, lineas, formacion, proyectos, generadores, capitulos, sobre, mapa, img, js, fuentes,
    css: conHuella('web.css', estilos),
    cssGeneradores: conHuella('generadores.css', encoger(leer('publico/css/generadores.css'))),
    sqlite: conHuella('sqlite.js', readFileSync(join(raiz, 'publico/librerias/sql-asm.js'))),
    colores: { fondo: color('fondo') },
    foto: ajustes.foto ? img(ajustes.foto, `${ajustes.nombre}, desarrollador web y estudiante de Sistemas y Redes en Valencia`, '(min-width: 600px) 224px, 160px') : '',
    og: '/compartir.png',
    ogDe: Object.fromEntries(proyectos.map((p) => [p.slug, fotos['proyectos/' + p.imagen]?.redes || '/compartir.png'])),
    logos: Object.fromEntries(['correo', 'linkedin', 'github', 'youtube', 'instagram', 'tiktok'].map((n) => [n, leerSvg(`publico/logos/${n}.svg`).replace(/<svg[^>]*?viewBox="([^"]+)"[^>]*>/, '<svg class="logo" viewBox="$1" aria-hidden="true">').trim()])),
    hoy: new Date().toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Madrid' }),
    anyo: new Date().getFullYear(),
    fechaIso: new Date().toISOString().slice(0, 10),
  };

  // Páginas
  const rutas = ['/', '/proyectos/'];
  escribir('index.html', inicio(w));
  escribir('proyectos/index.html', indice(w));
  for (const p of proyectos) { rutas.push(`/proyectos/${p.slug}/`); escribir(`proyectos/${p.slug}/index.html`, proyecto(w, p)); }
  rutas.push('/generadores/');
  escribir('generadores/index.html', indiceGeneradores(w));
  for (const g of generadores) { rutas.push(g.ruta); escribir(g.ruta.slice(1) + 'index.html', generador(w, g)); }
  for (const r of listaResueltos) {
    rutas.push(r.ruta);
    escribir(r.ruta.slice(1) + 'index.html', resueltos(w, r));
    cpSync(join(raiz, 'publico', r.pdf), join(dist, r.pdf));
  }
  if (capitulos.length) { rutas.push(SECCION.ruta); escribir(SECCION.ruta.slice(1) + 'index.html', indiceBlog(w)); }
  for (const c of capitulos) { if (!c.borrador) rutas.push(c.ruta); escribir(c.ruta.slice(1) + 'index.html', capitulo(w, c)); }
  const hojas = legales(w); // con «noindex» y fuera del mapa del sitio: en Google le quitaban el sitio a los proyectos
  for (const l of hojas) escribir(l.ruta.slice(1) + 'index.html', l.html);
  escribir('404.html', noEncontrada(w));

  // Buscadores
  // Abierto a todos, también a los de ChatGPT, Claude o Perplexity. Sin dominio, cada
  // página lleva «noindex», y para que los buscadores lo lean hay que dejarles entrar.
  escribir('robots.txt', `User-agent: *\nAllow: /\n${ajustes.url ? `\nSitemap: ${ajustes.url}/sitemap.xml\n` : ''}`);
  // La fecha solo va donde se sabe: el «cambiado:» de cada archivo, o la «fecha:» de un capítulo
  const cambios = Object.fromEntries([...proyectos.map((p) => [`/proyectos/${p.slug}/`, p.cambiado]), ...generadores.map((g) => [g.ruta, g.cambiado]), ...listaResueltos.map((r) => [r.ruta, r.cambiado]), ...capitulos.map((c) => [c.ruta, c.cambiado || c.fecha])]);
  if (ajustes.url) escribir('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rutas.map((r) => { const dia = cambios[r]; return `<url><loc>${ajustes.url}${r}</loc>${dia ? `<lastmod>${dia}</lastmod>` : ''}</url>`; }).join('\n')}\n</urlset>\n`);

  // Lo que necesita herramientas/avisar.mjs: la clave de IndexNow y qué commit está publicado
  if (ajustes.url && ajustes.indexNow) {
    escribir(`${ajustes.indexNow}.txt`, ajustes.indexNow);
    escribir('version.txt', process.env.WORKERS_CI_COMMIT_SHA || process.env.GITHUB_SHA || 'local');
  }

  // Cabeceras de Cloudflare: seguridad y caché
  const ga = !!ajustes.googleAnalytics, cf = !!ajustes.cloudflareAnalytics;
  const formulario = new URL(ajustes.formulario).origin;
  const g = ' https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com';
  const csp = [
    "default-src 'none'",
    `script-src 'self'${ga ? ' https://*.googletagmanager.com' : ''}${cf ? ' https://static.cloudflareinsights.com' : ''}`,
    "style-src 'self'",
    "font-src 'self'",
    `img-src 'self'${ga ? ' https://*.google-analytics.com https://*.googletagmanager.com' : ''}`,
    `connect-src 'self' ${formulario}${ga ? g : ''}${cf ? ' https://cloudflareinsights.com' : ''}`,
    `form-action 'self' ${formulario}`,
    "base-uri 'none'", "frame-ancestors 'none'", "manifest-src 'self'",
  ].join('; ');
  escribir('_headers', `/*
  Content-Security-Policy: ${csp}
  Strict-Transport-Security: max-age=31536000
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()

/a/*
  Cache-Control: public, max-age=31536000, immutable

/cv-marcos-martinez.pdf
  X-Robots-Tag: noindex
${ajustes.url ? listaResueltos.map((r) => `\n${r.pdf}\n  Link: <${ajustes.url}${r.ruta}>; rel="canonical"\n`).join('') : ''}`);
  // /cv, una dirección corta para el currículum, y las de la web antigua, para que no se rompa ningún enlace
  escribir('_redirects', `/cv /cv-marcos-martinez.pdf 302
/cv/ /cv-marcos-martinez.pdf 302
/aviso-legal.html /aviso-legal/ 301
/politica-privacidad.html /privacidad/ 301
/politica-privacidad /privacidad/ 301
/politica-cookies.html /cookies/ 301
/politica-cookies /cookies/ 301
/divulgacion.html / 301
/divulgacion / 301
${capitulos.length ? `/blog/ ${SECCION.ruta} 301\n/blog ${SECCION.ruta} 301\n` : ''}`);
  pasarADist();
  console.log(`Web lista en dist/: ${rutas.length + hojas.length + 1} páginas, ${proyectos.length} proyectos, ${capitulos.length} ${capitulos.length === 1 ? 'capítulo' : 'capítulos'}${process.env.BORRADORES ? ' con los borradores' : ''} (${((Date.now() - inicioReloj) / 1000).toFixed(1)} s)${ajustes.url ? '' : '\nSin dominio todavía: los buscadores no la guardarán.'}`);
  return { rutas, proyectos };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  construir().catch((e) => { console.error('\nNo se ha podido construir la web.\n' + e.message + '\n'); process.exit(1); });
}
