// Convierte los textos de contenido/ en HTML. Es un markdown pequeño, a
// propósito: títulos, párrafos, listas, negrita, enlaces y los bloques :::
// que se explican en README.md. Todo lo demás se escapa.

export const esc = (s = '') =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const slug = (s) =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const enLinea = (s) =>
  esc(s)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(\d)\^(\d+)/g, '$1<sup>$2</sup>') // 2^13
    .replace(/\[([^\]]+)\]\(((?:https?:\/\/|\/|#|mailto:)[^)\s]+)\)/g, '<a href="$2">$1</a>');

const pares = (lineas) =>
  lineas.map((l) => {
    const i = l.indexOf(':');
    return [l.slice(0, i).trim(), l.slice(i + 1).trim()];
  });
const columnas = (lineas) => lineas.map((l) => l.split('|').map((c) => c.trim()));
export const leerAbrir = (lineas) => columnas(lineas).map((c) => {
  const [foto, nombre, texto, url] = c.length > 3 ? c : ['', ...c];
  if (!/^https:\/\//.test(url || '')) throw new Error(`en «:::abrir», a «${nombre || foto}» le falta el enlace`);
  return { foto, nombre, texto, url };
});
export const tarjetas = (lista, img, nivel = 3) =>
  `<ul class="abrir">${lista.map((t) => `<li>${t.foto ? img(t.foto, '', '(min-width: 1000px) 380px, 92vw') : ''}<div><h${nivel}>${esc(t.nombre)}</h${nivel}><p>${esc(t.texto)}</p><p><a class="boton claro" href="${esc(t.url)}" target="_blank" rel="noopener" data-evento="salir">Abrir<span class="oculto"> ${esc(t.nombre)} (se abre en otra pestaña)</span></a></p></div></li>`).join('')}</ul>`;
// «Qué le dije | Qué contestó | Qué hizo»
export const leerOpiniones = (lineas) => columnas(lineas).map((c) => {
  if (c.length !== 3) throw new Error(`en «:::opiniones», «${c[0]}» tiene que llevar tres partes separadas por |`);
  return c;
});
const mayus = (s) => s[0].toUpperCase() + s.slice(1);

const bloques = {
  // :::cifras → «4:00 | para salir»
  cifras: (l) =>
    `<ul class="cifras">${columnas(l).map(([n, t]) => `<li><strong>${esc(n)}</strong> ${enLinea(t)}</li>`).join('')}</ul>`,

  // :::fichas Título → «7 | Cuadro eléctrico»
  fichas: (l, titulo) =>
    `${titulo ? `<h3>${enLinea(titulo)}</h3>` : ''}<ul class="fichas">${columnas(l)
      .map(([n, t]) => `<li><span class="ficha-num" aria-hidden="true">${esc(n)}</span><span>${enLinea(t)}</span></li>`)
      .join('')}</ul>`,

  // :::fallo → «fallo: …» y «arreglo: …» (o cualquier otra pareja, con «titulo: …»)
  fallo: (l, _t, indice) => {
    const p = pares(l);
    const titulo = p.find(([k]) => k === 'titulo')?.[1] || 'Un fallo y su arreglo';
    const id = slug(titulo);
    indice.push({ id, titulo });
    return `<section class="fallo"><h2 id="${id}">${esc(titulo)}</h2>${p
      .filter(([k]) => k !== 'titulo')
      .map(([k, v]) => `<p><strong>${esc(mayus(k))}:</strong> ${enLinea(v)}</p>`)
      .join('')}</section>`;
  },

  // :::reparto → «yo: …» e «ia: …», tantas líneas como haga falta
  reparto: (l) => {
    const p = pares(l);
    const lista = (quien) => p.filter(([k]) => k === quien).map(([, v]) => `<li>${enLinea(v)}</li>`).join('');
    return `<div class="reparto"><div><h3>Yo</h3><ul>${lista('yo')}</ul></div><div><h3>La IA</h3><ul>${lista('ia')}</ul></div></div>`;
  },

  // :::abrir → «Nombre | Qué es | https://…», tarjetas con su enlace. La foto es opcional y va delante
  abrir: (l, _t, _i, img) => tarjetas(leerAbrir(l), img),

  // :::opiniones → «Qué le dije | Qué contestó | Qué hizo»
  opiniones: (l) =>
    `<ul class="opiniones">${leerOpiniones(l).map(([dije, dijo, hizo]) => `<li><span class="dije">${enLinea(dije)}</span><strong>${esc(dijo)}</strong><span>${enLinea(hizo)}</span></li>`).join('')}</ul>`,

  // :::practica Te toca a ti → «texto: …» y «enlace: Abrir el generador | /generadores/ipv4/»
  practica: (l, titulo) => {
    const d = Object.fromEntries(pares(l));
    const [nombre, url] = (d.enlace || '').split('|').map((x) => x.trim());
    if (!/^(\/|https:\/\/)/.test(url || '')) throw new Error('en «:::practica» falta «enlace: Texto del botón | dirección»');
    return `<section class="practica"><div><h2>${esc(titulo || 'Te toca a ti')}</h2>${d.texto ? `<p>${enLinea(d.texto)}</p>` : ''}</div><a class="boton" href="${esc(url)}">${esc(nombre)}</a></section>`;
  },

  // :::tabla De qué va → la primera línea, los títulos: «Prefijo | Máscara | Equipos»
  tabla: (l, titulo) => {
    const [cabeza, ...filas] = columnas(l);
    if (!titulo) throw new Error('a «:::tabla» le falta decir de qué va: «:::tabla Equipos por máscara»');
    for (const f of filas) if (f.length !== cabeza.length) throw new Error(`en «:::tabla ${titulo}», la fila «${f[0]}» tiene que llevar ${cabeza.length} partes separadas por |`);
    return `<div class="tabla" role="region" aria-label="${esc(titulo)}" tabindex="0"><table><thead><tr>${cabeza.map((c) => `<th scope="col">${enLinea(c)}</th>`).join('')}</tr></thead><tbody>${filas.map(([c, ...r]) => `<tr><th scope="row">${enLinea(c)}</th>${r.map((x) => `<td>${enLinea(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  },

  // :::codigo De qué va → código tal cual, línea a línea
  codigo: (l, titulo) => `<pre><code>${l.map(esc).join('\n')}</code></pre>`,

  // :::imagen archivo.webp → «alt: …» y «pie: …»
  imagen: (l, archivo, _i, img) => {
    const d = Object.fromEntries(pares(l));
    if (!d.alt) throw new Error(`falta «alt» en la imagen ${archivo}`);
    return `<figure>${img(archivo, d.alt, '(min-width: 1100px) 800px, 94vw')}${d.pie ? `<figcaption>${enLinea(d.pie)}</figcaption>` : ''}</figure>`;
  },

  // :::imagenes → «archivo.webp | qué se ve», para capturas verticales
  imagenes: (l, _t, _i, img) =>
    `<div class="moviles">${columnas(l).map(([a, alt]) => {
      if (!alt) throw new Error(`falta la descripción de ${a}`);
      return img(a, alt, '(min-width: 700px) 300px, 45vw');
    }).join('')}</div>`,
};

// «propios» son los bloques que solo valen en una página, como :::vlsm
export function markdown(texto, img, propios = {}) {
  const todos = { ...bloques, ...propios };
  const lineas = texto.replace(/\r/g, '').split('\n');
  const indice = [];
  const salida = [];
  let i = 0;
  const lista = (re, tag) => {
    const li = [];
    while (i < lineas.length && re.test(lineas[i])) li.push(`<li>${enLinea(lineas[i++].replace(re, ''))}</li>`);
    salida.push(`<${tag}>${li.join('')}</${tag}>`);
  };

  while (i < lineas.length) {
    const l = lineas[i];
    if (!l.trim()) { i++; continue; }
    const b = l.match(/^:::([a-z]+)\s*(.*)$/);
    if (b) {
      if (!todos[b[1]]) throw new Error(`no existe el bloque «:::${b[1]}»`);
      const dentro = [];
      i++;
      while (i < lineas.length && lineas[i].trim() !== ':::') {
        if (lineas[i].trim()) dentro.push(lineas[i].trim());
        i++;
      }
      if (i >= lineas.length) throw new Error(`el bloque «:::${b[1]}» no se cierra con :::`);
      i++;
      salida.push(todos[b[1]](dentro, b[2].trim(), indice, img));
    } else if (/^## /.test(l)) {
      const titulo = l.slice(3).trim();
      const id = slug(titulo);
      indice.push({ id, titulo });
      salida.push(`<h2 id="${id}">${enLinea(titulo)}</h2>`);
      i++;
    } else if (/^### /.test(l)) {
      salida.push(`<h3>${enLinea(l.slice(4).trim())}</h3>`);
      i++;
    } else if (/^- /.test(l)) lista(/^- /, 'ul');
    else if (/^\d+\. /.test(l)) lista(/^\d+\. /, 'ol');
    else {
      const p = [];
      while (i < lineas.length && lineas[i].trim() && !/^(#{2,3} |- |\d+\. |:::)/.test(lineas[i])) p.push(lineas[i++].trim());
      if (!p.length) throw new Error(`no entiendo esta línea: «${l}»`);
      // «[Marcos: …]» es un hueco por escribir: se ve en el borrador y no deja publicar
      salida.push(`<p${/^\[Marcos:/.test(p[0]) ? ' class="por-escribir"' : ''}>${enLinea(p.join(' '))}</p>`);
    }
  }
  return { html: salida.join('\n'), indice };
}
