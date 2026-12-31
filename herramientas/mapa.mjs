// Calcula dónde va cada puerto y cada cable del mapa de la portada.
// No hay que tocarlo al añadir proyectos: reparte solo.
//
//   - Una línea con 5 puertos o menos ocupa media fila; con más, la fila entera.
//     Con 6 también cabe en media si todos los nombres son cortos (CORTO letras).
//   - Si una línea pasa de 8, sigue en otra fila.
//   - La formación va en el centro, a los lados del switch, si caben 6.
//   - El switch hace de pantalla: mide PANTALLA y los puertos no la pisan.

const ANCHO = 1200, FILA = 200, ARRIBA = 96;
const PANTALLA = { ancho: 600, alto: 256 };
// Dónde van los puertos de medio lado, según cuántos sean. El otro lado es igual, en espejo.
const MEDIO = { 1: [90], 2: [90, 270], 3: [110, 270, 430], 4: [90, 210, 330, 450], 5: [84, 182, 280, 378, 476], 6: [66, 148, 230, 312, 394, 476] };
const CORTO = 8;
const cabeEnMedia = (p) => p.length <= 5 || (p.length === 6 && p.every((x) => x.nombre.length <= CORTO));
// Con los puertos muy seguidos, lo que ocupa cada uno se estrecha (en % del mapa)
const HUECO = { 5: 7.8, 6: 6.6 };
const izq = (n) => (n ? MEDIO[n] : []);
const der = (n) => izq(n).map((x) => ANCHO - x).reverse();
// Los puertos que van a cada lado de la pantalla
const LADO = { 0: [], 1: [150], 2: [84, 214], 3: [58, 152, 246] };
const EJE = ANCHO / 2;

const trozos = (a, n) => Array.from({ length: Math.ceil(a.length / n) }, (_, i) => a.slice(i * n, i * n + n));

export function calcularMapa(lineas) {
  // 1. Cada línea se parte en tramos: enteros (hasta 8) o medios (hasta 5 o 6)
  const filas = [];
  let media = null;
  const centro = lineas.find((l) => l.centro && l.puertos.length <= 6);
  for (const l of lineas) {
    if (l === centro) continue;
    trozos(l.puertos, 8).forEach((puertos, i) => {
      const t = { linea: l, puertos, primero: i === 0, tramo: i };
      if (!cabeEnMedia(puertos)) filas.push([{ ...t, lado: 'todo' }]);
      else if (media) { media.push({ ...t, lado: 'der' }); media = null; }
      else { media = [{ ...t, lado: 'izq' }]; filas.push(media); }
    });
  }

  // 2. Se reparten arriba y abajo del switch
  const arriba = [], abajo = [];
  filas.forEach((f) => (arriba.length <= abajo.length ? arriba : abajo).push(f));
  const orden = [...arriba.reverse(), centro ? [{ linea: centro, puertos: centro.puertos, primero: true, lado: 'centro' }] : [], ...abajo];
  const iCentro = arriba.length;
  const alto = ARRIBA + FILA * (orden.length - 1) + 80;
  const yCentro = ARRIBA + FILA * iCentro;

  // 3. Coordenadas y dibujo de los cables
  const puertos = [], cables = [], rotulos = [];
  orden.forEach((fila, i) => {
    const y = ARRIBA + FILA * i;
    const d = Math.abs(i - iCentro);
    for (const t of fila) {
      const n = t.puertos.length;
      let xs;
      if (t.lado === 'todo') xs = [...izq(Math.ceil(n / 2)), ...der(Math.floor(n / 2))];
      else if (t.lado === 'izq') xs = izq(n);
      else if (t.lado === 'der') xs = der(n);
      else xs = [...LADO[Math.floor(n / 2)], ...LADO[Math.ceil(n / 2)].map((x) => ANCHO - x).reverse()];

      const lados = new Set(xs.map((x) => (x < EJE ? 'izq' : 'der')));
      for (const lado of lados) {
        const s = lado === 'izq' ? -1 : 1;
        const borde = lado === 'izq' ? 40 : ANCHO - 40;
        const eje = EJE + s * Math.max(10, 40 - (d - 1) * 20);
        const v = i < iCentro ? 1 : -1;
        const tronco = d ? `M${eje} ${yCentro} V${y + v * 46} Q${eje} ${y} ${eje + s * 46} ${y} H` : `M${EJE} ${y} H`;
        cables.push({ linea: t.linea.id, d: tronco + borde });
        t.puertos.forEach((p, j) => {
          if ((xs[j] < EJE ? 'izq' : 'der') === lado) puertos.push({ id: p.id, x: xs[j], y, camino: tronco + xs[j], junto: t.lado === 'centro' ? n > 4 && 7.8 : t.lado !== 'todo' && HUECO[n] });
        });
      }
      rotulos.push({ linea: t.linea.id, clase: `r-${t.linea.id}${t.tramo || ''}`, nombre: t.linea.nombre, sigue: !t.primero, lado: t.lado === 'der' ? 'der' : 'izq', y: y - 70 });
    }
  });
  return { ancho: ANCHO, alto, yCentro, pantalla: PANTALLA, puertos, cables, rotulos };
}
