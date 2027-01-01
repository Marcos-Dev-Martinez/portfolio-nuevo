// Generador de ejercicios de VLSM
// La lógica la escribió Claude para Marcos. Se carga solo en su página.
const $ = s => document.querySelector(s);
// Cada subred lleva un color de la web: están en generadores.css (.lan-1 a .lan-5 y .lan-wan)
const PAL = ['lan-1','lan-2','lan-3','lan-4','lan-5'];
// El sitio y el ancho de cada tramo se ponen desde aquí: la seguridad de la web no deja escribir estilos en el HTML
const poner = (el, html) => { el.innerHTML = html; el.querySelectorAll('[data-x]').forEach(x => { x.style.left = x.dataset.x + '%'; if (x.dataset.w) x.style.width = x.dataset.w + '%'; }); };
const LANS = ['Ventas','Marketing','Dirección','Aula 1','Aula 2','Laboratorio','Recepción','Almacén','Informática','Contabilidad','Secretaría','Biblioteca','Wi-Fi invitados','Servidores','RR. HH.','Taller'];
const WANS = ['Enlace R1–R2','Enlace R2–R3','Enlace R1–R3'];
const LEVELS = {
  basico:{t:'Básico',d:'Clase C, de 3 a 4 redes locales y sin enlaces WAN.'},
  wan:{t:'Con WAN',d:'Clase C con enlaces /30 entre routers.'},
  trampas:{t:'Trampas',d:'Hosts justo en el límite (7, 15, 31, 63…), donde falla casi todo el mundo.'},
  octeto3:{t:'3.er octeto',d:'Solo redes grandes (más de 254 hosts): todos los bloques saltan al tercer octeto. El paso previo a Clase B.'},
  claseb:{t:'Clase B',d:'Bloques que cruzan el tercer octeto.'}
};
const FIELDS = [['net','Red'],['pre','Prefijo'],['mask','Máscara'],['first','Primer host'],['last','Último host'],['bc','Broadcast']];
const ri = (a,b) => a + Math.floor(Math.random()*(b-a+1));
const pick = a => a[Math.floor(Math.random()*a.length)];
const shuffle = a => { a = a.slice(); for (let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const toStr = n => [Math.floor(n/16777216)%256, Math.floor(n/65536)%256, Math.floor(n/256)%256, n%256].join('.');
const toInt = s => { const m = String(s).trim().match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/); if (!m) return null; const p = m.slice(1).map(Number); if (p.some(x => x > 255)) return null; return p[0]*16777216 + p[1]*65536 + p[2]*256 + p[3]; };
const maskOf = p => 4294967296 - 2**(32-p);
const sizeFor = h => { let s = 4; while (s < h + 2) s *= 2; return s; };
const prefOf = s => 32 - Math.log2(s);
const parsePref = v => { const t = String(v).trim().replace(/^\//,''); if (!/^\d{1,2}$/.test(t)) return null; const n = Number(t); return n <= 32 ? n : null; };
const mmss = ms => { const s = Math.floor(ms/1000); return Math.floor(s/60) + ':' + String(s%60).padStart(2,'0'); };
const store = { get(k,d){ try { const v = localStorage.getItem(k); return v === null ? d : v; } catch(e){ return d; } }, set(k,v){ try { localStorage.setItem(k,v); } catch(e){} } };

function gen(level){
  for (let tries = 0; tries < 1000; tries++){
    let P = 24, base;
    if (level === 'claseb' || level === 'octeto3'){ P = level === 'claseb' ? pick([20,21,22]) : pick([19,20,21]); const tb = 2**(24-P); const top = level === 'octeto3' && Math.random() < .4 ? 10*16777216 + ri(0,255)*65536 : 172*16777216 + ri(16,31)*65536; base = top + ri(0,256/tb-1)*tb*256; }
    else { const k = ri(0,3); base = k===0 ? 192*16777216+168*65536+ri(1,254)*256 : k===1 ? 10*16777216+ri(0,255)*65536+ri(0,255)*256 : k===2 ? 172*16777216+ri(16,31)*65536+ri(0,255)*256 : ri(193,223)*16777216+ri(0,255)*65536+ri(0,255)*256; }
    const BS = 2**(32-P), names = shuffle(LANS);
    let hosts = [];
    if (level === 'basico'){ const n = ri(3,4); for (let i=0;i<n;i++) hosts.push(ri(3,120)); }
    else if (level === 'wan'){ const n = ri(3,5); for (let i=0;i<n;i++) hosts.push(ri(3,100)); }
    else if (level === 'trampas'){ hosts = shuffle([6,7,8,14,15,16,30,31,32,62,63,64,126]).slice(0, ri(4,5)); }
    else if (level === 'octeto3'){ const n = ri(2,3); for (let i=0;i<n;i++) hosts.push(ri(255, Math.min(BS/2-2, 3000))); }
    else { const n = ri(3,5); hosts.push(ri(258, Math.min(BS/2-2, 2000))); for (let i=1;i<n;i++) hosts.push(ri(20, Math.min(600, BS/4))); }
    const reqs = hosts.map((h,i) => ({name:names[i], hosts:h, wan:false}));
    const w = level === 'basico' || level === 'octeto3' ? 0 : level === 'wan' ? ri(1,3) : ri(1,2);
    for (let i=0;i<w;i++) reqs.push({name:WANS[i], hosts:2, wan:true});
    reqs.forEach(r => { r.size = sizeFor(r.hosts); r.prefix = prefOf(r.size); });
    const total = reqs.reduce((a,r) => a + r.size, 0);
    if (total > BS || total < BS*(level === 'claseb' || level === 'octeto3' ? 0.35 : 0.45)) continue;
    let li = 0;
    reqs.forEach(r => { r.color = r.wan ? 'lan-wan' : PAL[li++ % PAL.length]; });
    const order = reqs.map((r,i) => i).sort((a,b) => reqs[b].size - reqs[a].size || a - b);
    let cur = base;
    order.forEach(i => { reqs[i].sol = cur; cur += reqs[i].size; });
    const shown = reqs.slice().sort((a,b) => b.hosts - a.hosts);
    return {base, P, BS, used:total, reqs:shown};
  }
  return null;
}

function strip(el, segs, base, BS){
  const lab = v => { const n = base + Math.min(v, BS-1); return BS <= 256 ? '.' + (n%256) : '.' + (Math.floor(n/256)%256) + '.' + (n%256); };
  poner(el, '<div class="bar" aria-hidden="true">' + segs.map(s => {
    const l = (s.start-base)/BS*100, w = s.size/BS*100;
    return `<div class="tramo ${s.color}${s.bad ? ' choca' : ''}" data-x="${l}" data-w="${w}" title="${esc(s.label)}: ${toStr(s.start)}/${prefOf(s.size)}">${w > 9 ? `<span>${esc(s.label)}</span>` : ''}</div>`;
  }).join('') + '</div><div class="ticks" aria-hidden="true">' + [0,.25,.5,.75,1].map(q => `<span data-x="${q*100}">${lab(Math.round(q*BS))}</span>`).join('') + '</div>');
}

let level = store.get('vlsm-level','wan'); if (!LEVELS[level]) level = 'wan';
let solved = Number(store.get('vlsm-solved','0')) || 0;
let prob = null, t0 = 0, running = false, seen = false, hecho = false, dicho = '';

function renderLevels(){
  $('#levels').innerHTML = Object.entries(LEVELS).map(([k,v]) => `<button class="pill" type="button" data-lv="${k}" aria-pressed="${k===level}">${v.t}</button>`).join('');
  $('#lvdesc').textContent = LEVELS[level].d;
}

function newProblem(){
  prob = gen(level);
  if (!prob) { $('#fb').innerHTML = '<p>No he podido generar un problema. Pulsa otra vez.</p>'; return; }
  seen = false; hecho = false; t0 = Date.now(); running = true;
  $('#net').textContent = toStr(prob.base) + '/' + prob.P;
  $('#reqs').innerHTML = prob.reqs.map(r => `<li><i class="dot ${r.color}"></i><b>${esc(r.name)}</b><span>${r.wan ? '2 hosts' : r.hosts + ' hosts'}</span></li>`).join('');
  $('#rows').innerHTML = prob.reqs.map((r,i) => `<div class="row"><div class="who"><i class="dot ${r.color}"></i><span><b>${esc(r.name)}</b><small>${r.wan ? 'Enlace, 2 hosts' : r.hosts + ' hosts'}</small></span></div>` +
    FIELDS.map(([k,l]) => `<label class="f"><span class="lab">${l}</span><input id="a${i}-${k}" data-i="${i}" inputmode="decimal" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${l} de ${esc(r.name)}"></label>`).join('') + '</div>').join('');
  $('#fb').className = 'fb'; $('#fb').innerHTML = '';
  $('#sol').hidden = true; $('#show').textContent = 'Ver solución';
  $('#time').textContent = '0:00';
  live();
}

function userSegs(){
  const segs = [];
  prob.reqs.forEach((r,i) => {
    const n = toInt($(`#a${i}-net`).value), p = parsePref($(`#a${i}-pre`).value);
    if (n === null || p === null || p < prob.P || p > 30) return;
    const s = 2**(32-p);
    if (n % s !== 0 || n < prob.base || n + s > prob.base + prob.BS) return;
    segs.push({start:n, size:s, color:r.color, label:r.name});
  });
  segs.forEach(a => { a.bad = segs.some(b => b !== a && a.start < b.start + b.size && b.start < a.start + a.size); });
  return segs;
}

function live(){
  const segs = userSegs();
  strip($('#strip'), segs, prob.base, prob.BS);
  const used = segs.filter(s => !s.bad).reduce((a,s) => a + s.size, 0);
  $('#used').textContent = segs.length ? `Tu reparto ocupa ${used} de ${prob.BS} direcciones${segs.some(s => s.bad) ? '. Las rayadas se solapan con otra subred.' : '.'}` : 'Escribe la red y el prefijo de cada fila y aquí irá apareciendo tu reparto.';
}

function check(){
  const sets = {}; prob.reqs.forEach(r => (sets[r.size] = sets[r.size] || []).push(r.sol));
  const claimed = new Set(), hints = new Set(); let ok = 0, tot = 0;
  prob.reqs.forEach((r,i) => {
    const el = k => $(`#a${i}-${k}`), val = k => el(k).value.trim();
    const mark = (k,g) => { tot++; if (g) ok++; el(k).classList.toggle('ok', g); el(k).classList.toggle('bad', !g); el(k).setAttribute('aria-invalid', String(!g)); };
    const up = parsePref(val('pre'));
    mark('pre', up === r.prefix);
    if (up !== null && up !== r.prefix) hints.add(2**(32-up) < r.size ? `${r.name}: ${r.hosts} hosts no caben en un /${up}. Con el +2 necesitas al menos ${r.hosts+2} direcciones.` : `${r.name}: un /${up} es más grande de lo necesario. Busca el bloque más pequeño en el que 2ⁿ − 2 ≥ ${r.hosts}.`);
    else if (up === null && val('pre')) hints.add('Escribe el prefijo como /26 o como 26.');
    const um = toInt(val('mask'));
    mark('mask', um === maskOf(r.prefix));
    if (um !== null && up === r.prefix && um !== maskOf(r.prefix)) hints.add(`Un /${r.prefix} en decimal es ${toStr(maskOf(r.prefix))}.`);
    const un = toInt(val('net'));
    const inSet = un !== null && sets[r.size].includes(un);
    const good = inSet && !claimed.has(un);
    if (good) claimed.add(un);
    mark('net', good);
    const inside = un !== null && un >= prob.base && un + r.size <= prob.base + prob.BS;
    const aligned = inside && un % r.size === 0;
    if (un !== null && !good){
      if (!inside) hints.add(`${r.name}: ${toStr(un)} se sale de la red ${toStr(prob.base)}/${prob.P}.`);
      else if (!aligned) hints.add(`${r.name}: ${toStr(un)} no puede ser la red de un /${r.prefix}. Tiene que ser múltiplo de ${r.size >= 256 ? r.size/256 + ' en el tercer octeto y acabar en .0' : r.size + ' en el último octeto'}.`);
      else if (inSet) hints.add(`${toStr(un)} está repetida en dos filas.`);
      else hints.add(`${r.name}: ${toStr(un)} es una red válida, pero no es la que toca. ¿Has ordenado de mayor a menor y empezado justo después del broadcast anterior?`);
    }
    let rest = true;
    ['first','last','bc'].forEach((k,j) => { const v = toInt(val(k)); const g = aligned && v === un + [1, r.size-2, r.size-1][j]; if (!g) rest = false; mark(k, g); });
    if (aligned && !rest) hints.add(r.size > 256 ? `${r.name}: el bloque ocupa ${r.size/256} valores del tercer octeto. La siguiente red empezaría en ${toStr(un + r.size)}, y el broadcast es la dirección de justo antes. Primer host = red + 1; último host = broadcast − 1.` : 'Primer host = red + 1. Broadcast = red + tamaño del bloque − 1. Último host = broadcast − 1.');
  });
  const fb = $('#fb');
  if (ok === tot){
    running = false;
    if (!hecho){ // cada ejercicio cuenta una sola vez, aunque se compruebe más
      hecho = true;
      if (!seen){ solved++; store.set('vlsm-solved', String(solved)); $('#solved').textContent = solved; }
      dicho = seen ? 'Todo bien, aunque esta vez habías mirado la solución.' : '¡Perfecto! Resuelto en ' + mmss(Date.now() - t0) + '.';
    }
    fb.className = 'fb good';
    fb.innerHTML = `<p>${dicho}</p>`;
  } else {
    fb.className = 'fb warn';
    const h = [...hints].slice(0, 5);
    fb.innerHTML = `<p>${ok} de ${tot} casillas bien.</p>` + (h.length ? '<ul>' + h.map(x => `<li>${esc(x)}</li>`).join('') + '</ul>' : '');
  }
}

function showSol(){
  const sol = $('#sol');
  if (!sol.hidden){ sol.hidden = true; $('#show').textContent = 'Ver solución'; return; }
  if (!hecho) seen = true;
  running = false;
  const rs = prob.reqs.slice().sort((a,b) => a.sol - b.sol);
  strip($('#solstrip'), rs.map(r => ({start:r.sol, size:r.size, color:r.color, label:r.name})), prob.base, prob.BS);
  const H = ['Subred','Hosts','Red','Prefijo','Máscara','Primer host','Último host','Broadcast'];
  $('#soltable').innerHTML = '<thead><tr>' + H.map(h => `<th scope="col">${h}</th>`).join('') + '</tr></thead><tbody>' + rs.map(r => {
    const c = [esc(r.name), r.hosts, toStr(r.sol), '/' + r.prefix, toStr(maskOf(r.prefix)), toStr(r.sol+1), toStr(r.sol+r.size-2), toStr(r.sol+r.size-1)];
    return '<tr>' + c.map((v,j) => `<td data-l="${H[j]}">${j === 0 ? `<i class="dot ${r.color}"></i>` : ''}${v}</td>`).join('') + '</tr>';
  }).join('') + `</tbody>`;
  sol.hidden = false; $('#show').textContent = 'Ocultar solución';
}

function cheat(){
  const H = ['Prefijo','Máscara','Direcciones','Hosts útiles'];
  const ps = []; for (let p=30; p>=20; p--) ps.push(p);
  $('#cheat').innerHTML = '<thead><tr>' + H.map(h => `<th scope="col">${h}</th>`).join('') + '</tr></thead><tbody>' + ps.map(p => {
    const c = ['/' + p, toStr(maskOf(p)), (2**(32-p)).toLocaleString('es-ES'), (2**(32-p)-2).toLocaleString('es-ES')];
    return '<tr>' + c.map((v,j) => `<td data-l="${H[j]}">${v}</td>`).join('') + '</tr>';
  }).join('') + '</tbody>';
}

$('#levels').addEventListener('click', e => { const b = e.target.closest('[data-lv]'); if (!b) return; level = b.dataset.lv; store.set('vlsm-level', level); renderLevels(); newProblem(); });
$('#rows').addEventListener('input', e => { if (e.target.matches('input')){ e.target.classList.remove('ok','bad'); e.target.removeAttribute('aria-invalid'); live(); } });
$('#rows').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('input')) check(); });
$('#check').addEventListener('click', check);
$('#show').addEventListener('click', showSol);
$('#new').addEventListener('click', newProblem);
const tick = setInterval(() => { if (running) $('#time').textContent = mmss(Date.now() - t0); }, 1000);

$('#solved').textContent = solved;
renderLevels(); cheat(); newProblem();
