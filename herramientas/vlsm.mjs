// Resuelve los ejercicios de contenido/resueltos/vlsm.md al montar la web. En
// el archivo solo está el enunciado: así no se puede publicar una cuenta mal.
export const ip = (n) => [24, 16, 8, 0].map((b) => Math.floor(n / 2 ** b) % 256).join('.');
const numero = (s) => s.split('.').reduce((n, o) => n * 256 + Number(o), 0);
export const mascara = (p) => ip(2 ** 32 - 2 ** (32 - p));

// «Una tienda | 192.168.50.0/24», y debajo «Almacén | 40» o «Aula | 31 | 30 ordenadores y el router»
export function resolver(cabecera, lineas) {
  const [titulo, red = ''] = cabecera.split('|').map((x) => x.trim());
  const falla = (m) => { throw new Error(`en «:::vlsm ${titulo}», ${m}`); };
  const m = red.match(/^((?:(?:25[0-5]|2[0-4]\d|1?\d?\d)(?:\.(?!\/)|(?=\/))){4})\/(\d\d?)$/);
  if (!m) falla('falta la red: «:::vlsm Una tienda | 192.168.50.0/24»');
  const base = numero(m[1]), prefijo = Number(m[2]), total = 2 ** (32 - prefijo);
  if (prefijo < 8 || prefijo > 29 || base % total) falla(`${red} no es una dirección de red`);

  const e = { titulo, red, base, prefijo, total, nota: '', subredes: [] };
  let cabe = true;
  for (const l of lineas) {
    if (/^nota:/.test(l)) { e.nota = l.slice(5).trim(); continue; }
    if (/^cabe:/.test(l)) { cabe = !/^cabe:\s*no$/i.test(l); continue; }
    const [nombre, n, detalle = ''] = l.split('|').map((x) => x.trim());
    const equipos = Number(n);
    if (!nombre || !Number.isInteger(equipos) || equipos < 2) falla(`no entiendo la línea «${l}». Se escribe «Almacén | 40»`);
    let bloque = 4;
    while (bloque < equipos + 2) bloque *= 2;
    e.subredes.push({ nombre, equipos, detalle, enlace: /^Enlace/.test(nombre), bloque, prefijo: 32 - Math.log2(bloque) });
  }
  // El color va por orden de enunciado y los enlaces, todos en gris
  let c = 0;
  for (const s of e.subredes) s.color = s.enlace ? 'lan-wan' : `lan-${(c++ % 5) + 1}`;
  e.ocupa = e.subredes.reduce((t, s) => t + s.bloque, 0);
  e.cabe = e.ocupa <= total;
  if (e.cabe !== cabe) falla(e.cabe ? 'pone «cabe: no», y sí que cabe' : `no cabe: hacen falta ${e.ocupa} direcciones y hay ${total}. Si es aposta, añade «cabe: no»`);

  e.orden = [...e.subredes].sort((a, b) => b.equipos - a.equipos);
  let donde = base;
  for (const s of e.orden) {
    Object.assign(s, { desde: donde, red: ip(donde), mascara: mascara(s.prefijo), primero: ip(donde + 1), ultimo: ip(donde + s.bloque - 2), broadcast: ip(donde + s.bloque - 1) });
    donde += s.bloque;
  }
  e.libre = e.cabe && e.ocupa < total ? { desde: ip(donde), hasta: ip(base + total - 1), cuantas: total - e.ocupa } : null;
  return e;
}

// La solución, contada. La usan la página y el PDF
const lista = (x) => (x.length < 2 ? x.join('') : `${x.slice(0, -1).join(', ')} ${/^h?i/i.test(x.at(-1)) ? 'e' : 'y'} ${x.at(-1)}`);
export const mil = (n) => (n > 9999 ? n.toLocaleString('es-ES') : String(n));
export function pasos(e, { rango = true } = {}) {
  const redes = e.orden.filter((s) => !s.enlace), enlaces = e.orden.filter((s) => s.enlace);
  const final = enlaces.length ? (enlaces.length > 1 ? `, y al final los ${enlaces.length} enlaces` : ', y al final el enlace') : '';
  const nombres = redes.map((s) => `${s.nombre} (${s.equipos})`);
  return [
    ['Orden', `${final ? nombres.join(', ') : lista(nombres)}${final}.`],
    ...e.orden.map((s) => [s.nombre, `${s.detalle ? `${s.detalle} son ${s.equipos}. ` : ''}${s.equipos} + 2 = ${s.equipos + 2}, ${s.equipos + 2 === s.bloque ? 'que llena justo un' : 'así que un'} bloque de ${s.bloque}, un /${s.prefijo}.${e.cabe && rango ? ` Va de ${s.red} a ${s.broadcast}.` : ''}`]),
  ];
}
export const resumen = (e) => (!e.cabe
  ? `No cabe. Los bloques suman ${e.orden.map((s) => s.bloque).join(' + ')} = ${mil(e.ocupa)} direcciones y un /${e.prefijo} tiene ${mil(e.total)}.`
  : e.libre
    ? `Ocupa ${mil(e.ocupa)} de las ${mil(e.total)} direcciones. Queda libre de ${e.libre.desde} a ${e.libre.hasta}.`
    : `Ocupa las ${mil(e.total)} direcciones: no sobra ninguna.`);

// Tamaños de bloque, del /30 al /20
export const tamanos = Array.from({ length: 11 }, (_, i) => 30 - i).map((p) => ({ prefijo: p, mascara: mascara(p), bloque: 2 ** (32 - p), equipos: 2 ** (32 - p) - 2 }));
