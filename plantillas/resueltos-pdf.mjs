// Los mismos ejercicios para imprimir: los enunciados delante, con la tabla en
// blanco, y las soluciones detrás. Lo convierte en PDF herramientas/pdf.mjs.
import { esc } from '../herramientas/markdown.mjs';
import { pasos, resumen, tamanos, mil } from '../herramientas/vlsm.mjs';

const CABEZA = ['Subred', 'Equipos', 'Red', 'Máscara', 'Primer equipo', 'Último equipo', 'Broadcast'];
const tabla = (cabeza, filas, clase = '') => `<table class="${clase}"><thead><tr>${cabeza.map((c) => `<th>${c}</th>`).join('')}</tr></thead><tbody>${filas.map((f) => `<tr>${f.map((x) => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const pide = (s) => `<b>${esc(s.nombre)}</b>, ${esc(s.detalle || (s.enlace ? '2 direcciones' : `${s.equipos} equipos`))}`;

export function resueltosPdf(r, { nombre, url, fuentes }) {
  const limpia = url.replace('https://', '');
  const g = r.generador;
  let n = 0;
  // Los títulos de cada grupo salen del mismo texto que la página
  const partes = r.cuerpo.split(/^## /m).slice(1).map((p) => ({
    titulo: p.split('\n')[0].trim(),
    texto: p.split('\n').slice(1).join('\n').split(/^:::vlsm/m)[0].trim(),
    ejercicios: [...p.matchAll(/^:::vlsm /gm)].map(() => [++n, r.ejercicios[n - 1]]),
  }));
  const grupo = (f) => partes.map((p) => p.ejercicios.map(([i, e], k) => `<section>${k ? '' : `<h2>${esc(p.titulo)}</h2>${f === enunciado ? `<p class="texto">${esc(p.texto)}</p>` : ''}`}${f(i, e)}</section>`).join('')).join('');
  const enunciado = (i, e) => `<h3>${i}. ${esc(e.titulo)} <span>${e.red}</span></h3>
<ul>${e.subredes.map((s) => `<li>${pide(s)}</li>`).join('')}</ul>
${tabla(CABEZA, e.subredes.map(() => CABEZA.map(() => '')), 'hueca')}`;
  const solucion = (i, e) => `<h3>${i}. ${esc(e.titulo)} <span>${e.red}</span></h3>
<ol>${pasos(e, { rango: false }).map(([k, v]) => `<li><b>${esc(k)}:</b> ${esc(v)}</li>`).join('')}</ol>
${e.cabe ? tabla(CABEZA, e.orden.map((s) => [esc(s.nombre), s.equipos, `${s.red}/${s.prefijo}`, s.mascara, s.primero, s.ultimo, s.broadcast])) : ''}
<p><b>${esc(resumen(e))}</b>${e.nota ? ` ${esc(e.nota)}` : ''}</p>`;

  return `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><title>${esc(r.titulo)} | ${esc(nombre)}</title>
<meta name="author" content="${esc(nombre)}">
<style>
@font-face { font-family: 'Saira Condensed'; font-weight: 800; src: url(${fuentes.titulos}); }
@font-face { font-family: 'Overpass'; font-weight: 100 900; src: url(${fuentes.texto}); }
@page { size: A4; margin: 14mm 14mm 16mm; @bottom-left { content: '${limpia}${r.ruta}'; font: 9pt Overpass; } @bottom-right { content: counter(page) ' de ' counter(pages); font: 9pt Overpass; } }
* { box-sizing: border-box; margin: 0; }
body { font: 10.5pt/1.42 Overpass, sans-serif; color: #000; font-variant-numeric: tabular-nums; }
h1, h2 { font-family: 'Saira Condensed', sans-serif; font-weight: 800; line-height: .95; letter-spacing: -.01em; }
h1 { font-size: 40pt; }
h2 { font-size: 23pt; margin: 1mm 0 1.5mm; }
.intro { margin-bottom: 7mm; }
.intro p { max-width: 165mm; margin-top: 2.5mm; }
.soluciones { break-before: page; margin-bottom: 4mm; }
section { break-inside: avoid; margin-bottom: 5mm; }
.texto { margin-bottom: 3mm; }
h3 { font-size: 12.5pt; font-weight: 900; padding-top: 2mm; border-top: 1.2mm solid #000; }
h3 span { float: right; }
ul { display: flex; flex-wrap: wrap; gap: .5mm 6mm; padding: 0; margin-top: 1mm; list-style: none; }
ol { padding-left: 5mm; margin-top: 1mm; }
table { width: 100%; margin: 2mm 0; border-collapse: collapse; }
th, td { padding: .9mm 2mm .6mm 0; border-bottom: .25mm solid #767676; text-align: left; font-size: 10pt; white-space: nowrap; }
th { border-bottom: .6mm solid #000; font-weight: 800; }
.hueca { table-layout: fixed; }
.hueca th, .hueca td { padding-left: 1.5mm; border: .25mm solid #767676; }
.hueca td { height: 7.6mm; }
.hueca th:nth-child(1) { width: 17%; } .hueca th:nth-child(2) { width: 10%; } .hueca th:nth-child(3) { width: 17%; }
.medidas { width: 120mm; }
a { color: inherit; }
</style></head><body>
<div class="intro">
<h1>${esc(r.titulo)}</h1>
<p>${r.ejercicios.length} ejercicios, de fácil a difícil. Primero van los enunciados, con la tabla en blanco, y detrás las soluciones con cada paso.</p>
<p>El número de equipos ya cuenta todo lo que lleva IP, también el router. Si dos subredes necesitan el mismo bloque, da igual cuál pongas antes.</p>
<p>Para hacer más, con la corrección al momento: <a href="${url}${g.ruta}">${limpia}${g.ruta}</a></p>
<h2 style="margin-top:6mm">Qué bloque hace falta</h2>
${tabla(['Prefijo', 'Máscara', 'Direcciones', 'Equipos'], tamanos.map((t) => [`/${t.prefijo}`, t.mascara, mil(t.bloque), mil(t.equipos)]), 'medidas')}
</div>
${grupo(enunciado)}
<div class="soluciones"><h1>Soluciones</h1></div>
${grupo(solucion)}
</body></html>`;
}
