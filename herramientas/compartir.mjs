// Las imágenes que salen al compartir la web: la de la portada y la de cada capítulo
// de «Por mi cuenta», con el color de su tema. Se hacen solas al construir la web.
// Las letras salen de publico/fuentes/letras.json, que son las de la web
// convertidas en dibujo: así sale igual en cualquier ordenador, tenga o no las fuentes.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';

const ANCHO = 1200, ALTO = 630, MARGEN = 68;

export function prepararLetras(raiz) {
  const fuentes = JSON.parse(readFileSync(join(raiz, 'publico/fuentes/letras.json'), 'utf8'));
  // Lo que no esté en el archivo (un emoji, por ejemplo) no se dibuja
  const letra = (f, c) => fuentes[f].letras[c] || (/\s/.test(c) ? fuentes[f].letras[' '] : [0, '']);
  const par = (f, a, b) => fuentes[f].pares[a + b] || 0;
  const medir = (f, t, cuerpo, junto = 0) => [...t].reduce((n, c, i, l) => n + letra(f, c)[0] + junto + (i ? par(f, l[i - 1], c) : 0), 0) * cuerpo / 1000;
  const dibujar = (f, t, x, y, cuerpo, color, junto = 0) => {
    let n = 0, antes = '';
    const trazos = [...t].map((c) => {
      n += par(f, antes, c);
      const d = letra(f, c)[1] && `<path transform="translate(${n} 0)" d="${letra(f, c)[1]}"/>`;
      n += letra(f, c)[0] + junto;
      antes = c;
      return d;
    }).join('');
    return `<g fill="${color}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${cuerpo / 1000})">${trazos}</g>`;
  };
  return { medir, dibujar };
}

// Parte el título en las líneas más parejas que quepan
function partir(palabras, lineas, cabe) {
  if (lineas === 1) return cabe(palabras.join(' ')) ? [palabras.join(' ')] : null;
  let mejor = null, nota = Infinity;
  for (let i = 1; i <= palabras.length - lineas + 1; i++) {
    const primera = palabras.slice(0, i).join(' ');
    if (!cabe(primera)) break;
    const resto = partir(palabras.slice(i), lineas - 1, cabe);
    if (!resto) continue;
    const todas = [primera, ...resto], largos = todas.map((t) => t.length), n = Math.max(...largos) - Math.min(...largos);
    if (n < nota) { nota = n; mejor = todas; }
  }
  return mejor;
}

export async function imagenCapitulo({ medir, dibujar }, { titulo, rotulo, firma, fondo, texto, noche, sobreNoche }) {
  const JUNTO = -16, palabras = titulo.split(/\s+/);
  let cuerpo = 168, lineas = null;
  // El cuerpo más grande con el que el título cabe entre el rótulo y el cable
  for (; cuerpo >= 60 && !lineas; cuerpo -= 4) {
    const cabe = (t) => medir('titulo', t, cuerpo, JUNTO) <= ANCHO - 2 * MARGEN;
    for (let n = 1; n <= 4 && n <= palabras.length && !lineas; n++) if (n * cuerpo * 0.95 <= 358) lineas = partir(palabras, n, cabe);
    if (lineas) break;
  }
  if (!lineas) lineas = [titulo];
  const salto = cuerpo * (lineas.length > 2 ? 0.95 : 0.92), alto = (lineas.length - 1) * salto + cuerpo * 0.69;
  const arriba = 122 + (350 - alto) / 2 + cuerpo * 0.69;
  const x = MARGEN, yCable = 545;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${ANCHO}" height="${ALTO}" viewBox="0 0 ${ANCHO} ${ALTO}">
<rect width="${ANCHO}" height="${ALTO}" fill="${fondo}"/>
${dibujar('texto', rotulo, x, 96, 34, texto)}
${dibujar('texto', firma, ANCHO - MARGEN - medir('texto', firma, 34), 96, 34, texto)}
${lineas.map((t, i) => dibujar('titulo', t, x - 4, arriba + i * salto, cuerpo, texto, JUNTO)).join('\n')}
<path d="M0 ${yCable}H${ANCHO}" stroke="${texto}" stroke-width="20"/>
<rect x="${x + 4}" y="${yCable - 37}" width="86" height="74" rx="12" fill="${noche}" stroke="${texto === sobreNoche ? sobreNoche : noche}" stroke-width="7"/>
${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M${x + 27 + i * 8} ${yCable - 33}v17" stroke="${sobreNoche}" stroke-width="3.4"/>`).join('')}
</svg>`;
  return sharp(Buffer.from(svg)).png({ palette: true }).toBuffer();
}

// La de la portada: el nombre como en la web y el dibujo en 3D, en su hueco
export async function imagenPortada({ medir, dibujar }, { forma, fondo, texto }) {
  const JUNTO = -20, [nombre, apellido] = ['MARCOS', 'MARTÍNEZ'];
  const cuerpo = 246, x = MARGEN - 6;
  const ancho = Math.round(ANCHO - MARGEN - x - medir('titulo', nombre, cuerpo, JUNTO) - 34);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${ANCHO}" height="${ALTO}" viewBox="0 0 ${ANCHO} ${ALTO}">
<rect width="${ANCHO}" height="${ALTO}" fill="${fondo}"/>
${dibujar('titulo', nombre, x, 222, cuerpo, texto, JUNTO)}
<g stroke="${texto}" stroke-width="40" stroke-linejoin="round" paint-order="stroke">${dibujar('titulo', apellido, x, 466, cuerpo, fondo, JUNTO)}</g>
${dibujar('texto', 'Hago páginas web en Valencia', MARGEN, 560, 48, texto)}
</svg>`;
  const dibujo = await sharp(forma).resize(ancho).toBuffer({ resolveWithObject: true });
  return sharp(Buffer.from(svg)).composite([{ input: dibujo.data, left: ANCHO - MARGEN - ancho, top: Math.round(137 - dibujo.info.height / 2) }]).png().toBuffer();
}
