// Generador de ejercicios de IPv4 y subnetting
// La lógica la escribió Claude para Marcos. Se carga solo en su página.
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ri = (a,b) => a + Math.floor(Math.random()*(b-a+1));
const pick = a => a[Math.floor(Math.random()*a.length)];
const P32 = 4294967296;
const toStr = n => [Math.floor(n/16777216)%256, Math.floor(n/65536)%256, Math.floor(n/256)%256, n%256].join('.');
const toInt = s => { const m = String(s).trim().match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/); if (!m) return null; const p = m.slice(1).map(Number); if (p.some(x => x > 255)) return null; return p[0]*16777216 + p[1]*65536 + p[2]*256 + p[3]; };
const maskOf = p => P32 - 2**(32-p);
const prefOfMask = m => { for (let p=0; p<=32; p++) if (maskOf(p) === m) return p; return null; };
const parsePref = v => { const t = String(v).trim().replace(/^\//,''); if (!/^\d{1,2}$/.test(t)) return null; const n = Number(t); return n <= 32 ? n : null; };
const parseCount = v => { const t = String(v).trim().replace(/[.\s,]/g,'').replace(/[−–]/g,'-').toLowerCase(); const m = t.match(/^2(?:\^|\*\*|elevadoa)(\d{1,2})(-2)?$/); if (m) return 2**Number(m[1]) - (m[2] ? 2 : 0); return /^\d+$/.test(t) ? Number(t) : null; };
const fmt = n => n.toLocaleString('es-ES');
const mmss = ms => { const s = Math.floor(ms/1000); return Math.floor(s/60) + ':' + String(s%60).padStart(2,'0'); };
const store = { get(k,d){ try { const v = localStorage.getItem(k); return v === null ? d : v; } catch(e){ return d; } }, set(k,v){ try { localStorage.setItem(k,v); } catch(e){} } };
const DEF = {A:8, B:16, C:24};
const RANGE = {A:'1 y 126', B:'128 y 191', C:'192 y 223'};
const ORD = n => n + '.ª';

let mode = store.get('ipv4-mode','sub'); if (!['ip','sub'].includes(mode)) mode = 'sub';
let cls = store.get('ipv4-cls','mix'); if (!['mix','A','B','C'].includes(cls)) cls = 'mix';
let ask = store.get('ipv4-ask','mix'); if (!['subs','hosts','mix'].includes(ask)) ask = 'mix';
let rfc = store.get('ipv4-rfc','0') === '1';
let solved = Number(store.get('ipv4-solved','0')) || 0;
let ex = null, t0 = 0, running = false, seen = false, hecho = false, dicho = '', showBin = false;

function genIP(){
  const c = cls === 'mix' ? pick(['A','B','B','C','C']) : cls;
  const o1 = c === 'A' ? ri(1,126) : c === 'B' ? ri(128,191) : ri(192,223);
  const r = Math.random();
  let p = c === 'C' ? ri(24,30) : c === 'B' ? (r < .5 ? ri(24,30) : ri(17,23)) : (r < .4 ? ri(24,30) : r < .75 ? ri(16,23) : ri(9,15));
  if (Math.random() < .1) p = DEF[c];
  const size = 2**(32-p);
  let ip;
  do { ip = o1*16777216 + ri(0,16777215); } while (ip % size === 0 || ip % size === size-1);
  const net = ip - ip % size;
  return {kind:'ip', c, ip, p, size, net, bc:net+size-1, useMask:Math.random() < .5};
}

function genSub(){
  const c = cls === 'mix' ? pick(['A','B','B','C','C']) : cls;
  const H = 32 - DEF[c];
  const base = c === 'A' ? ri(1,126)*16777216 : c === 'B' ? ri(128,191)*16777216 + ri(0,255)*65536 : ri(192,223)*16777216 + ri(0,255)*65536 + ri(0,255)*256;
  const byHosts = ask === 'hosts' || (ask === 'mix' && Math.random() < .45);
  const n = ri(rfc ? 2 : 1, H-2), h = H - n;
  const cap = x => rfc ? 2**x - 2 : 2**x;
  let need;
  if (byHosts) need = ri(Math.max(1, 2**(h-1) - 1), 2**h - 2);
  else need = ri(Math.max(rfc ? 1 : 2, (n === 1 ? 0 : cap(n-1)) + 1), cap(n));
  const T = 2**n, S = 2**h;
  const lo = rfc && T >= 4 ? 2 : 1, hi = rfc && T >= 4 ? T-1 : T, top = Math.min(hi, lo + 60);
  const used = new Set(), qs = [];
  for (const kind of ['rango','red','bc','asig']){
    let N, g = 0;
    do { N = ri(lo, top); } while (used.has(N) && g++ < 30 && top - lo >= 3);
    used.add(N); qs.push({kind, N});
  }
  return {kind:'sub', c, H, base, byHosts, need, n, h, T, S, d:DEF[c], p:DEF[c]+n, qs};
}

const subNet = N => ex.base + (N-1)*ex.S;

function bitRow(label, num, a, b){
  const leido = num === null ? '' : `<span class="oculto">${toStr(num).split('.').map(o => Number(o).toString(2).padStart(8,'0')).join('.')}</span>`;
  let html = `<div class="bitrow"><span>${esc(label)}</span>${leido}<div class="octs" aria-hidden="true">`;
  for (let o=0; o<4; o++){
    html += '<div class="oct">';
    for (let k=0; k<8; k++){
      const i = o*8 + k;
      const c = a === null ? '' : i < a ? ' n' : i < b ? ' s' : ' h';
      const bit = num === null ? '' : Math.floor(num / 2**(31-i)) % 2;
      html += `<span class="b${c}">${bit}</span>`;
    }
    html += '</div>';
  }
  return html + '</div></div>';
}

function liveBits(){
  const box = $('#bitsbox');
  if (ex.kind === 'sub'){
    const dm = toInt(val('def')), cm = toInt(val('cus'));
    const dp = dm === null ? null : prefOfMask(dm), cp = cm === null ? null : prefOfMask(cm);
    const a = dp, b = cp !== null && dp !== null && cp >= dp ? cp : dp;
    box.innerHTML = bitRow('Tus máscaras', null, a, b === null ? a : b) +
      `<p class="legend"><span><i class="l-red"></i>Red (máscara por defecto)</span><span><i class="l-prestado"></i>Bits prestados</span><span><i class="l-host"></i>Host</span>` +
      (a !== null ? `<span>${a} de red${b !== null && b > a ? ', ' + (b-a) + ' prestados' : ''}, ${32-(b ?? a)} de host</span>` : '<span>Escribe la máscara por defecto y la personalizada y aquí verás cómo se reparten los 32 bits.</span>') + '</p>';
  } else {
    const p = ex.useMask ? parsePref(val('mp')) : ex.p;
    box.innerHTML = showBin ? bitRow('IP en binario', ex.ip, p, p) + `<p class="legend"><span><i class="l-red"></i>Bits de red</span><span><i class="l-host"></i>Bits de host</span><button class="linkbtn" type="button" id="bintog">Ocultar binario</button></p>`
      : `<p class="legend"><button class="linkbtn" type="button" id="bintog">Ver la IP en binario</button></p>`;
  }
}

function fieldHTML(k, l, sel){
  if (sel) return `<label class="f"><span>${l}</span><select id="f-${k}"><option value="">Elige</option><option>A</option><option>B</option><option>C</option></select></label>`;
  return `<label class="f"><span>${l}</span><input id="f-${k}" inputmode="${['tsub','usub','taddr','uaddr','hosts'].includes(k) ? 'text' : 'decimal'}" autocomplete="off" autocapitalize="off" spellcheck="false"></label>`;
}
const val = k => { const el = $('#f-' + k); return el ? el.value.trim() : ''; };

function render(){
  $('#modes').querySelectorAll('[data-mode]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
  $('#clsopt').innerHTML = [['mix','Mezcla'],['A','A'],['B','B'],['C','C']].map(([k,t]) => `<button class="pill sm" type="button" data-cls="${k}" aria-pressed="${k===cls}">${t}</button>`).join('');
  $('#askopt').innerHTML = [['subs','Subredes'],['hosts','Hosts'],['mix','Mezcla']].map(([k,t]) => `<button class="pill sm" type="button" data-ask="${k}" aria-pressed="${k===ask}">${t}</button>`).join('');
  $('#askwrap').hidden = $('#rfcwrap').hidden = mode !== 'sub';
  $('#rfc').checked = rfc;
  $('#note').textContent = mode === 'sub'
    ? 'La 1.ª subred es la que empieza en la propia red de partida, así que la subred N empieza en (N − 1) × bloque. Con RFC 950 no se usan ni la primera ni la última subred: los bits se calculan con 2ⁿ − 2 ≥ subredes y no te preguntará por ellas. Los números grandes los puedes escribir con o sin puntos (1024 o 1.024) o como potencia: 2^13 para las direcciones y 2^13-2 para las útiles.'
    : 'La clase sale del primer octeto. La red se saca poniendo a 0 los bits de host, y el broadcast poniéndolos a 1. El prefijo lo puedes escribir como /26 o como 26, y con Intro también compruebas.';
}

function newEx(){
  ex = mode === 'sub' ? genSub() : genIP();
  seen = false; hecho = false; t0 = Date.now(); running = true; showBin = false;
  if (ex.kind === 'ip'){
    $('#plbl').textContent = 'Dirección IP';
    $('#big').textContent = toStr(ex.ip) + (ex.useMask ? '' : '/' + ex.p);
    $('#given').innerHTML = ex.useMask ? `Máscara <b>${toStr(maskOf(ex.p))}</b>` : 'Saca todo lo que se pide de esta dirección.';
    $('#fields').innerHTML = fieldHTML('cls','Clase',true) + fieldHTML('mp', ex.useMask ? 'Prefijo' : 'Máscara') + fieldHTML('net','Dirección de red') + fieldHTML('bc','Broadcast') + fieldHTML('first','Primer host') + fieldHTML('last','Último host') + fieldHTML('hosts','Hosts útiles');
    $('#qs').innerHTML = '';
  } else {
    $('#plbl').textContent = 'Red de partida';
    $('#big').textContent = toStr(ex.base);
    $('#given').innerHTML = (ex.byHosts ? `Hosts útiles necesarios: <b>${fmt(ex.need)}</b>` : `Subredes necesarias: <b>${fmt(ex.need)}</b>`) + (rfc ? '<span class="tag">RFC 950</span>' : '');
    $('#fields').innerHTML = fieldHTML('cls','Clase',true) + fieldHTML('def','Máscara por defecto') + fieldHTML('cus','Máscara personalizada') + fieldHTML('tsub','Total de subredes') + (rfc ? fieldHTML('usub','Subredes útiles (RFC 950)') : '') + fieldHTML('taddr','Direcciones por subred') + fieldHTML('uaddr','Direcciones útiles') + fieldHTML('bits','Bits prestados');
    const T = {rango:'Rango de la', red:'Dirección de red de la', bc:'Broadcast de la', asig:'Direcciones asignables de la'};
    $('#qs').innerHTML = '<h2>Preguntas</h2>' + ex.qs.map((q,i) => {
      const two = q.kind === 'rango' || q.kind === 'asig';
      return `<div class="q"><p>${T[q.kind]} ${ORD(q.N)} subred</p>` + (two ? fieldHTML('q'+i+'a','Desde') + fieldHTML('q'+i+'b','Hasta') : `<div class="one">${fieldHTML('q'+i+'a', q.kind === 'red' ? 'Red' : 'Broadcast')}</div>`) + '</div>';
    }).join('');
  }
  $('#fb').className = 'fb'; $('#fb').innerHTML = '';
  $('#sol').hidden = true; $('#show').textContent = 'Ver solución';
  $('#time').textContent = '0:00';
  liveBits();
}

function octetHint(ip, p){
  if (p % 8 === 0) return `Con /${p} la máscara corta justo entre octetos: la red copia los ${p/8} primeros octetos y pone el resto a 0, y el broadcast pone el resto a 255.`;
  const k = Math.floor(p/8), m = 256 - 2**(8 - p%8), blk = 2**(8 - p%8);
  const v = Math.floor(ip / 2**(24 - 8*k)) % 256, lo = Math.floor(v/blk)*blk;
  return `El octeto interesante es el ${k+1}.º (máscara ${m}). Bloque = 256 − ${m} = ${blk}. El ${v} cae entre ${lo} y ${lo+blk-1}, así que la red lleva ${lo} en ese octeto y 0 en los siguientes, y el broadcast lleva ${lo+blk-1} y 255 en los siguientes.`;
}

function subHint(N){
  const idx = N - 1, S = ex.S;
  let t = `${ORD(N)} subred: (${N} − 1) × ${fmt(S)} = ${fmt(idx*S)} direcciones desde ${toStr(ex.base)}. `;
  if (S < 256){ const per = 256/S, q = Math.floor(idx/per), r = idx % per; t += `Truco de las filas: en cada 256 caben ${per} subredes, ${idx} ÷ ${per} = ${q} y resto ${r}. Son ${q} ${q === 1 ? 'fila entera' : 'filas enteras'} (+${q} en los octetos de la izquierda) y ${r} × ${S} = ${r*S} en el último octeto.`; }
  else if (S < 65536){ const bs = S/256; t += `El bloque son ${bs} en el 3.er octeto: ${idx} × ${bs} = ${idx*bs}${idx*bs > 255 ? ' (lo que pase de 255 se lleva al 2.º octeto)' : ''}, y el 4.º octeto queda a 0.`; }
  else { const bs = S/65536; t += `El bloque son ${bs} en el 2.º octeto: ${idx} × ${bs} = ${idx*bs}, y el 3.º y el 4.º quedan a 0.`; }
  return t + ` Red ${toStr(subNet(N))}, broadcast ${toStr(subNet(N) + S - 1)}.`;
}

function expected(){
  const out = [];
  if (ex.kind === 'ip'){
    const H = 32 - ex.p;
    out.push(['cls','Clase', ex.c, v => v === ex.c, `${Math.floor(ex.ip/16777216)} está entre ${RANGE[ex.c]}: clase ${ex.c}.`]);
    if (ex.useMask) out.push(['mp','Prefijo','/' + ex.p, v => parsePref(v) === ex.p, `Cuenta los bits a 1 de la máscara: cada 255 son 8, y 128, 192, 224, 240, 248, 252, 254 son 1 a 7. Sale /${ex.p}.`]);
    else out.push(['mp','Máscara', toStr(maskOf(ex.p)), v => toInt(v) === maskOf(ex.p), `/${ex.p} son ${ex.p} unos: ${toStr(maskOf(ex.p))}.`]);
    const oh = octetHint(ex.ip, ex.p);
    out.push(['net','Dirección de red', toStr(ex.net), v => toInt(v) === ex.net, oh]);
    out.push(['bc','Broadcast', toStr(ex.bc), v => toInt(v) === ex.bc, oh]);
    out.push(['first','Primer host', toStr(ex.net+1), v => toInt(v) === ex.net+1, 'Primer host = red + 1. Último host = broadcast − 1.']);
    out.push(['last','Último host', toStr(ex.bc-1), v => toInt(v) === ex.bc-1, 'Primer host = red + 1. Último host = broadcast − 1.']);
    out.push(['hosts','Hosts útiles', fmt(2**H - 2), v => parseCount(v) === 2**H - 2, `Hay ${H} bits de host: 2^${H} − 2 = ${fmt(2**H - 2)}.`]);
  } else {
    const {c, n, h, H, T, S, d, p, need} = ex;
    const cap = x => rfc ? 2**x - 2 : 2**x;
    const bitsHint = ex.byHosts
      ? `Necesitas ${fmt(need)} hosts útiles: con ${h} bits de host salen 2^${h} − 2 = ${fmt(2**h - 2)}${h > 2 ? `, y con ${h-1} solo ${fmt(2**(h-1) - 2)}` : ''}. Bits prestados = ${H} − ${h} = ${n}.`
      : `Necesitas ${fmt(need)} subredes: 2^${n}${rfc ? ' − 2' : ''} = ${fmt(cap(n))} llega${n > 1 ? `, pero 2^${n-1}${rfc ? ' − 2' : ''} = ${fmt(cap(n-1))} no` : ''}. Hay que coger ${n} bits.`;
    out.push(['cls','Clase', c, v => v === c, `${Math.floor(ex.base/16777216)} está entre ${RANGE[c]}: clase ${c}.`]);
    out.push(['def','Máscara por defecto', toStr(maskOf(d)), v => toInt(v) === maskOf(d), `Clase ${c} → /${d} → ${toStr(maskOf(d))}.`]);
    out.push(['cus','Máscara personalizada', toStr(maskOf(p)), v => toInt(v) === maskOf(p), `/${d} + ${n} bits prestados = /${p} → ${toStr(maskOf(p))}.`]);
    out.push(['tsub','Total de subredes', fmt(T), v => parseCount(v) === T, `2^${n} = ${fmt(T)} subredes.`]);
    if (rfc) out.push(['usub','Subredes útiles (RFC 950)', fmt(T-2), v => parseCount(v) === T-2, `Con RFC 950 se quitan la primera y la última: ${fmt(T)} − 2 = ${fmt(T-2)}.`]);
    out.push(['taddr','Direcciones por subred', fmt(S), v => parseCount(v) === S, `Quedan ${h} bits de host: 2^${h} = ${fmt(S)}.`]);
    out.push(['uaddr','Direcciones útiles', fmt(S-2), v => parseCount(v) === S-2, `${fmt(S)} − 2 (red y broadcast) = ${fmt(S-2)}.`]);
    out.push(['bits','Bits prestados', String(n), v => parseCount(v) === n, bitsHint]);
    ex.qs.forEach((q,i) => {
      const net = subNet(q.N), bc = net + S - 1, hint = subHint(q.N), L = `${ORD(q.N)} subred`;
      if (q.kind === 'rango'){ out.push(['q'+i+'a',`Rango de la ${L}: desde`, toStr(net), v => toInt(v) === net, hint]); out.push(['q'+i+'b',`Rango de la ${L}: hasta`, toStr(bc), v => toInt(v) === bc, hint]); }
      if (q.kind === 'red') out.push(['q'+i+'a',`Red de la ${L}`, toStr(net), v => toInt(v) === net, hint]);
      if (q.kind === 'bc') out.push(['q'+i+'a',`Broadcast de la ${L}`, toStr(bc), v => toInt(v) === bc, hint + ' El broadcast es la siguiente red menos 1.']);
      if (q.kind === 'asig'){ out.push(['q'+i+'a',`Asignables de la ${L}: desde`, toStr(net+1), v => toInt(v) === net+1, hint + ' Las asignables van de red + 1 a broadcast − 1.']); out.push(['q'+i+'b',`Asignables de la ${L}: hasta`, toStr(bc-1), v => toInt(v) === bc-1, hint + ' Las asignables van de red + 1 a broadcast − 1.']); }
    });
  }
  return out;
}

function check(){
  const rows = expected(), hints = new Set(); let ok = 0;
  rows.forEach(([k,, , test, hint]) => {
    const el = $('#f-' + k), v = el.value.trim(), g = v !== '' && test(v);
    if (g) ok++;
    el.classList.toggle('ok', g); el.classList.toggle('bad', !g); el.setAttribute('aria-invalid', String(!g));
    if (!g && v !== ''){
      if ((k === 'def' || k === 'cus' || (k === 'mp' && !ex.useMask)) && parsePref(v) !== null && toInt(v) === null) hints.add('La máscara se escribe en decimal, por ejemplo 255.255.255.192, no como /26.');
      else hints.add(hint);
    }
  });
  const fb = $('#fb'), tot = rows.length;
  if (ok === tot){
    running = false;
    if (!hecho){ // cada ejercicio cuenta una sola vez, aunque se compruebe más
      hecho = true;
      if (!seen){ solved++; store.set('ipv4-solved', String(solved)); $('#solved').textContent = solved; }
      dicho = seen ? 'Todo bien, aunque esta vez habías mirado la solución.' : '¡Perfecto! Resuelto en ' + mmss(Date.now() - t0) + '.';
    }
    fb.className = 'fb good';
    fb.innerHTML = `<p>${dicho}</p>`;
  } else {
    fb.className = 'fb warn';
    const h = [...hints].slice(0, 4), empty = rows.filter(([k]) => !val(k)).length;
    fb.innerHTML = `<p>${ok} de ${tot} casillas bien${empty ? ` (${empty} sin rellenar)` : ''}.</p>` + (h.length ? '<ul>' + h.map(x => `<li>${esc(x)}</li>`).join('') + '</ul>' : '');
  }
}

function showSol(){
  const sol = $('#sol');
  if (!sol.hidden){ sol.hidden = true; $('#show').textContent = 'Ver solución'; return; }
  if (!hecho) seen = true;
  running = false;
  const rows = expected();
  $('#soltable').innerHTML = '<thead><tr><th scope="col">Casilla</th><th scope="col">Respuesta</th></tr></thead><tbody>' + rows.map(r => `<tr><td>${esc(r[1])}</td><td>${esc(r[2])}</td></tr>`).join('') + '</tbody>';
  $('#steps').innerHTML = [...new Set(rows.map(r => r[4]))].map(x => `<li>${esc(x)}</li>`).join('');
  if (ex.kind === 'ip') $('#solbits').innerHTML = bitRow('IP', ex.ip, ex.p, ex.p) + bitRow('Máscara', maskOf(ex.p), ex.p, ex.p) + bitRow('Red (host a 0)', ex.net, ex.p, ex.p) + bitRow('Broadcast (host a 1)', ex.bc, ex.p, ex.p);
  else $('#solbits').innerHTML = bitRow('Red de partida', ex.base, ex.d, ex.p) + bitRow('Máscara personalizada', maskOf(ex.p), ex.d, ex.p) + `<p class="legend"><span><i class="l-red"></i>${ex.d} bits de red</span><span><i class="l-prestado"></i>${ex.n} prestados</span><span><i class="l-host"></i>${ex.h} de host</span></p>`;
  sol.hidden = false; $('#show').textContent = 'Ocultar solución';
}

function cheat(){
  $('#cheatcls').innerHTML = '<thead><tr><th scope="col">Clase</th><th scope="col">Primer octeto</th><th scope="col">Máscara por defecto</th></tr></thead><tbody>' +
    [['A','1–126','255.0.0.0 (/8)'],['B','128–191','255.255.0.0 (/16)'],['C','192–223','255.255.255.0 (/24)']].map(r => '<tr>' + r.map(v => `<td>${v}</td>`).join('') + '</tr>').join('') + '</tbody>';
  const ps = [];
  for (let p=30; p>=16; p--) ps.push(p);
  $('#cheatpre').innerHTML = '<thead><tr><th scope="col">Prefijo</th><th scope="col">Máscara</th><th scope="col">Direcciones</th><th scope="col">Útiles</th></tr></thead><tbody>' +
    ps.map(p => `<tr><td>/${p}</td><td>${toStr(maskOf(p))}</td><td>${fmt(2**(32-p))}</td><td>${fmt(2**(32-p)-2)}</td></tr>`).join('') + '</tbody>';
}

$('#modes').addEventListener('click', e => { const b = e.target.closest('[data-mode]'); if (!b) return; mode = b.dataset.mode; store.set('ipv4-mode', mode); render(); newEx(); });
$('#clsopt').addEventListener('click', e => { const b = e.target.closest('[data-cls]'); if (!b) return; cls = b.dataset.cls; store.set('ipv4-cls', cls); render(); newEx(); });
$('#askopt').addEventListener('click', e => { const b = e.target.closest('[data-ask]'); if (!b) return; ask = b.dataset.ask; store.set('ipv4-ask', ask); render(); newEx(); });
$('#rfc').addEventListener('change', e => { rfc = e.target.checked; store.set('ipv4-rfc', rfc ? '1' : '0'); render(); newEx(); });
$('#bitsbox').addEventListener('click', e => { if (e.target.id === 'bintog'){ showBin = !showBin; liveBits(); } });
const onType = e => { if (e.target.matches('input,select')){ e.target.classList.remove('ok','bad'); e.target.removeAttribute('aria-invalid'); if (['f-def','f-cus','f-mp'].includes(e.target.id)) liveBits(); } };
$('#fields').addEventListener('input', onType);
$('#fields').addEventListener('change', onType);
$('#qs').addEventListener('input', onType);
const onKey = e => { if (e.key === 'Enter' && e.target.matches('input')) check(); };
$('#fields').addEventListener('keydown', onKey);
$('#qs').addEventListener('keydown', onKey);
$('#check').addEventListener('click', check);
$('#show').addEventListener('click', showSol);
$('#new').addEventListener('click', newEx);
const tick = setInterval(() => { if (running) $('#time').textContent = mmss(Date.now() - t0); }, 1000);

$('#solved').textContent = solved;
render(); cheat(); newEx();
