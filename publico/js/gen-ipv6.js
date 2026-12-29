// Generador de ejercicios de IPv6
// La lógica la escribió Claude para Marcos. Se carga solo en su página.
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ri = (a,b) => a + Math.floor(Math.random()*(b-a+1));
const pick = a => a[Math.floor(Math.random()*a.length)];
const H4 = n => n.toString(16).toUpperCase().padStart(4,'0');
const HX = n => n.toString(16).toUpperCase();
const fmt = n => n.toLocaleString('es-ES');
const mmss = ms => { const s = Math.floor(ms/1000); return Math.floor(s/60) + ':' + String(s%60).padStart(2,'0'); };
const store = { get(k,d){ try { const v = localStorage.getItem(k); return v === null ? d : v; } catch(e){ return d; } }, set(k,v){ try { localStorage.setItem(k,v); } catch(e){} } };
const parseCount = v => { const t = String(v).trim().replace(/[.\s,]/g,'').toLowerCase(); const m = t.match(/^2(?:\^|\*\*|elevadoa)(\d{1,2})$/); if (m) return 2**Number(m[1]); return /^\d+$/.test(t) ? Number(t) : null; };
const ORD = ['1.º','2.º','3.º','4.º','5.º','6.º','7.º','8.º'];

/* ---------- IPv6 helpers ---------- */
function parse6(raw){
  let s = String(raw).trim().replace(/\s+/g,'');
  if (!s) return {err:'Escribe una dirección.'};
  let len = null;
  const m = s.match(/^(.*)\/(\d{1,3})$/);
  if (m){ s = m[1]; len = Number(m[2]); if (len > 128) return {err:'El prefijo no puede pasar de /128.'}; }
  if (/[^0-9a-fA-F:]/.test(s)) return {err:'Solo valen cifras hexadecimales (0–9 y A–F) y los dos puntos.'};
  const dcCount = s.split('::').length - 1;
  if (dcCount > 1) return {err:'El :: solo se puede usar una vez por dirección.'};
  if (s.includes(':::')) return {err:'Hay tres dos puntos seguidos.'};
  let parts, dc = null;
  if (dcCount === 1){
    const [l, r] = s.split('::');
    const lp = l ? l.split(':') : [], rp = r ? r.split(':') : [];
    if (lp.some(x => x === '') || rp.some(x => x === '')) return {err:'Sobran dos puntos en algún sitio.'};
    if (lp.length + rp.length > 7) return {err:'Con :: tienen que faltar grupos: aquí ya hay 8 o más.'};
    dc = {start: lp.length, len: 8 - lp.length - rp.length};
    parts = [...lp, ...Array(dc.len).fill(null), ...rp];
  } else {
    parts = s.split(':');
    if (parts.length !== 8) return {err:'Sin :: tiene que haber exactamente 8 grupos y hay ' + parts.length + '.'};
    if (parts.some(x => x === '')) return {err:'Hay un grupo vacío: sobran dos puntos.'};
  }
  if (parts.some(x => x !== null && x.length > 4)) return {err:'Cada grupo tiene como mucho 4 cifras hexadecimales.'};
  const groups = parts.map(x => x === null ? 0 : parseInt(x,16));
  return {groups, parts, dc, len};
}
const full6 = g => g.map(H4).join(':');
function zeroRuns(g){
  const runs = []; let i = 0;
  while (i < 8){ if (g[i] === 0){ let j = i; while (j < 8 && g[j] === 0) j++; runs.push({start:i, len:j-i}); i = j; } else i++; }
  return runs;
}
function short6(g, single = false){
  const runs = zeroRuns(g);
  let best = null;
  for (const r of runs) if ((r.len >= 2 || (single && r.len === 1)) && (!best || r.len > best.len)) best = r;
  const h = g.map(HX);
  if (!best) return h.join(':');
  const l = h.slice(0, best.start).join(':'), r = h.slice(best.start + best.len).join(':');
  return l + '::' + r;
}
function type6(g){
  if (g.every(x => x === 0)) return 'unspec';
  if (g.slice(0,7).every(x => x === 0) && g[7] === 1) return 'loop';
  if ((g[0] & 0xFF00) === 0x0000) return 'embed';
  if ((g[0] & 0xE000) === 0x2000) return 'global';
  if ((g[0] & 0xFE00) === 0xFC00) return 'ula';
  if ((g[0] & 0xFFC0) === 0xFE80) return 'link';
  if ((g[0] & 0xFF00) === 0xFF00) return 'multi';
  return 'reserved';
}
const TYPES = [
  {k:'global', name:'Global unicast', range:'2000::/3 (de 2000 a 3FFF)', bits:'001', why:'Es como una IPv4 pública: se puede usar en Internet.'},
  {k:'ula', name:'Unique local', range:'FC00::/7 (de FC00 a FDFF)', bits:'1111 110', why:'Es como una IPv4 privada.'},
  {k:'link', name:'Link-local', range:'FE80::/10 (de FE80 a FEBF)', bits:'1111 1110 10', why:'Solo vale dentro del enlace: los routers no la reenvían.'},
  {k:'multi', name:'Multicast', range:'FF00::/8 (de FF00 a FFFF)', bits:'1111 1111', why:'Un paquete para varios destinos a la vez. En IPv6 no hay broadcast.'},
  {k:'loop', name:'Loopback', range:'::1', bits:'todo 0 menos el último bit', why:'Como 127.0.0.1: el equipo se hace ping a sí mismo.'},
  {k:'unspec', name:'Unspecified', range:':: (todo ceros)', bits:'los 128 bits a 0', why:'Solo se usa como origen cuando aún no hay dirección.'},
  {k:'embed', name:'Embedded IPv4', range:'0000::/8 (de 0000 a 00FF, salvo :: y ::1)', bits:'0000 0000', why:'Lleva una IPv4 metida en los últimos 32 bits, para pasar de IPv4 a IPv6.'}
];
const TNAME = Object.fromEntries(TYPES.map(t => [t.k, t]));
const bin16 = n => n.toString(2).padStart(16,'0').replace(/(.{4})/g,'$1 ').trim();

/* random group with a realistic share of leading zeros */
function rgroup(){
  const r = Math.random();
  if (r < .22) return ri(1,0xF);
  if (r < .42) return ri(0x10,0xFF);
  if (r < .58) return ri(0x100,0xFFF);
  if (r < .70) return ri(1,0xF) * 0x1000 + (Math.random() < .5 ? 0 : ri(0,0xFF)) ;
  return ri(0x1000,0xFFFF);
}
const PREF0 = () => pick([0x2001,0x2001,0x2000,0x3FFE,0x2600,0x2A02,0x3F00,0x2804, ri(0x2000,0x3FFF)]);

/* ---------- state ---------- */
let mode = store.get('ipv6gen.mode','abrev');
if (!['abrev','expand','tipo','sub'].includes(mode)) mode = 'abrev';
let level = store.get('ipv6gen.level','normal');
let askSub = store.get('ipv6gen.ask','mix');
let cur = null, solvedNow = false, t0 = Date.now(), running = true, hintStep = 0;
let solved = Number(store.get('ipv6gen.solved','0')) || 0;
$('#solved').textContent = solved;

/* ---------- generators ---------- */
function genAddrForAbrev(){
  for (let tries = 0; tries < 200; tries++){
    const g = Array(8).fill(0).map(rgroup);
    g[0] = pick([PREF0(), PREF0(), 0xFE80, 0xFC00 + ri(0,0x1FF), 0xFF02, ri(0x2000,0x3FFF)]);
    /* carve zero runs */
    const nRuns = level === 'trampas' ? ri(2,3) : ri(1,2);
    for (let k = 0; k < nRuns; k++){
      const len = level === 'trampas' ? pick([1,1,2,2,3]) : pick([1,2,2,3,4]);
      const st = ri(1, 8-len);
      for (let i = st; i < st+len; i++) g[i] = 0;
    }
    if (level === 'trampas'){
      /* force a tie between two runs sometimes, and groups with trailing zeros */
      if (Math.random() < .45){ g.splice(0,8, g[0], 0, 0, rgroup()||1, 0, 0, rgroup()||1, rgroup()||1); }
      const k = ri(1,7); if (g[k] !== 0) g[k] = ri(1,0xF) * pick([0x100,0x1000]);
    }
    const runs = zeroRuns(g);
    if (!runs.length) continue;
    if (g.every(x => x === 0)) continue;
    return g;
  }
  return [0x2001,0x0DB8,0,0,0x00AA,0,0,0x0271];
}
function genTipo(){
  const k = pick(['global','global','ula','ula','link','link','multi','multi','embed','embed','loop','unspec']);
  let g = Array(8).fill(0).map(() => Math.random() < .3 ? 0 : rgroup());
  if (k === 'global') g[0] = ri(0x2000,0x3FFF);
  if (k === 'ula') g[0] = ri(0xFC00,0xFDFF);
  if (k === 'link'){ g[0] = Math.random() < .6 ? 0xFE80 : ri(0xFE80,0xFEBF); if (g[0] === 0xFE80 && Math.random() < .7){ g[1]=g[2]=g[3]=0; } }
  if (k === 'multi') g[0] = Math.random() < .5 ? pick([0xFF02,0xFF01,0xFF05]) : ri(0xFF00,0xFFFF);
  if (k === 'embed'){ if (Math.random() < .6){ g = [0,0,0,0,0,0xFFFF, ri(0x0A00,0xC0A8), ri(1,0xFFFF)]; } else { g[0] = ri(1,0xFF); } }
  if (k === 'loop') g = [0,0,0,0,0,0,0,1];
  if (k === 'unspec') g = [0,0,0,0,0,0,0,0];
  if (type6(g) !== k) return genTipo();
  /* how to show it: full, short, partially short, with or without prefix */
  const r = Math.random();
  let text = r < .35 ? full6(g) : r < .8 ? short6(g) : g.map(x => Math.random() < .5 ? H4(x) : HX(x)).join(':');
  if (k !== 'loop' && k !== 'unspec' && Math.random() < .45) text += '/' + pick([48,52,56,60,64]);
  return {k, g, text};
}
function genSub(){
  const base = [PREF0(), rgroup(), rgroup()];
  const ask = askSub === 'mix' ? pick(['count','nth','nth']) : askSub;
  if (ask === 'count'){
    const L = pick([48,48,52,56,56,60]);
    const M = pick([52,56,60,64,64].filter(x => x > L));
    const g = [...base, 0, 0,0,0,0];
    if (L >= 52) g[3] = ri(1,0xF) * 0x1000 + (L >= 56 ? ri(0,0xF)*0x100 : 0) + (L >= 60 ? ri(0,0xF)*0x10 : 0);
    return {ask:'count', L, M, g, bits:M-L, n:2**(M-L)};
  }
  const v = pick(['48-64','48-64','56-64','60-64','48-52','52-56']);
  let L, M, N, g3base = 0, g3;
  if (v === '48-64'){ L=48; M=64; N = Math.random() < .7 ? ri(2,40) : ri(41,300); g3 = N-1; }
  if (v === '56-64'){ L=56; M=64; g3base = ri(1,0xFF) * 0x100; N = ri(2,256); g3 = g3base + N - 1; }
  if (v === '60-64'){ L=60; M=64; g3base = ri(1,0xFFF) * 0x10; N = ri(2,16); g3 = g3base + N - 1; }
  if (v === '48-52'){ L=48; M=52; N = ri(2,16); g3 = (N-1) * 0x1000; }
  if (v === '52-56'){ L=52; M=56; g3base = ri(1,0xF) * 0x1000; N = ri(2,16); g3 = g3base + (N-1) * 0x100; }
  const given = [...base, g3base, 0,0,0,0];
  const ans = [...base, g3, 0,0,0,0];
  return {ask:'nth', v, L, M, N, given, ans, g3base, g3};
}

/* ---------- strip ---------- */
function stripHTML(g, cls, title, labels = true){
  const hexs = g.map((x,gi) => {
    const h = H4(x);
    const ns = [...h].map((c,ni) => `<div class="n ${cls(gi,ni,c)}">${c}</div>`).join('');
    return `<div class="hx">${labels ? `<small>${gi+1}</small>` : ''}${ns}</div>`;
  }).join('');
  return `<span>${title}</span><div class="hexs" aria-hidden="true">${hexs}</div>`;
}
function subCls(L, M){ return (gi,ni) => { const nib = gi*4+ni; return nib < L/4 ? 'p' : nib < M/4 ? 's' : nib < 16 ? 'f' : 'i'; }; }
function subLegend(L, M){
  return `<p class="legend"><span><i class="l-red"></i>Prefijo que te dan (/${L})</span><span><i class="l-prestado"></i>Bits de subred (/${L} → /${M})</span>${M < 64 ? `<span><i class="l-resto"></i>Para subredes más pequeñas (/${M} → /64)</span>` : ''}<span><i class="l-host"></i>ID de interfaz (64 bits)</span></p>`;
}

/* ---------- render ---------- */
function setMode(m){
  mode = m; store.set('ipv6gen.mode', m);
  document.querySelectorAll('#modes .pill').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mode === m)));
  renderOpts(); newProblem();
}
function renderOpts(){
  const o = $('#opts');
  if (mode === 'abrev' || mode === 'expand'){
    o.innerHTML = `<div class="opt" role="group" aria-label="Nivel"><span>Nivel</span><div class="seg">
      <button class="pill sm" type="button" data-level="normal" aria-pressed="${level==='normal'}">Normal</button>
      <button class="pill sm" type="button" data-level="trampas" aria-pressed="${level==='trampas'}">Con trampas</button></div></div>`;
  } else if (mode === 'sub'){
    o.innerHTML = `<div class="opt" role="group" aria-label="Qué te piden"><span>Te piden</span><div class="seg">
      <button class="pill sm" type="button" data-ask="count" aria-pressed="${askSub==='count'}">Cuántas subredes</button>
      <button class="pill sm" type="button" data-ask="nth" aria-pressed="${askSub==='nth'}">La subred número N</button>
      <button class="pill sm" type="button" data-ask="mix" aria-pressed="${askSub==='mix'}">Mezcla</button></div></div>`;
  } else o.innerHTML = '';
  o.querySelectorAll('[data-level]').forEach(b => b.onclick = () => { level = b.dataset.level; store.set('ipv6gen.level', level); renderOpts(); newProblem(); });
  o.querySelectorAll('[data-ask]').forEach(b => b.onclick = () => { askSub = b.dataset.ask; store.set('ipv6gen.ask', askSub); renderOpts(); newProblem(); });
}
function field(id, label, ph){ return `<label class="f"><span>${label}</span><input id="${id}" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="${ph||''}"></label>`; }

function newProblem(){
  solvedNow = false; hintStep = 0; t0 = Date.now(); running = true; $('#time').textContent = '0:00';
  $('#fb').innerHTML = ''; $('#fb').className = 'fb'; $('#sol').hidden = true;
  $('#check').hidden = false; $('#hint').hidden = false;
  const F = $('#fields'); F.className = 'fields';
  if (mode === 'abrev'){
    const g = genAddrForAbrev(); cur = {g};
    $('#plbl').textContent = 'Escribe esta dirección en su forma más corta (reglas 1 y 2)';
    $('#big').textContent = full6(g); $('#given').textContent = '';
    F.className = 'fields wide';
    F.innerHTML = field('a1','Forma más corta','Ej.: 2001:DB8::1');
    $('#strip').innerHTML = '<span>Así se lee tu respuesta (el :: se rellena con ceros):</span><div class="hexs" id="live" aria-hidden="true"></div>';
    const upd = () => { const p = parse6($('#a1').value); const live = $('#live');
      if (!$('#a1').value.trim() || p.err){ live.innerHTML = Array(8).fill(0).map((_,i)=>`<div class="hx"><small>${i+1}</small>${'<div class="n z">·</div>'.repeat(4)}</div>`).join(''); return; }
      live.innerHTML = p.groups.map((x,i) => `<div class="hx"><small>${i+1}</small>${[...H4(x)].map(c => `<div class="n ${p.parts[i]===null?'f':''}">${c}</div>`).join('')}</div>`).join(''); };
    $('#a1').addEventListener('input', upd); upd();
  }
  if (mode === 'expand'){
    let g = genAddrForAbrev(); const shown = Math.random() < .25 ? short6(g, true) : short6(g); cur = {g, shown};
    $('#plbl').textContent = 'Escribe la dirección completa: 8 grupos de 4 cifras';
    $('#big').textContent = shown; $('#given').textContent = '';
    F.className = 'fields wide';
    F.innerHTML = field('a1','Forma completa','Ej.: 2001:0DB8:0000:0000:0000:0000:0000:0001');
    $('#strip').innerHTML = '';
  }
  if (mode === 'tipo'){
    const t = genTipo(); cur = t;
    $('#plbl').textContent = '¿Qué tipo de dirección IPv6 es?';
    $('#big').textContent = t.text; $('#given').textContent = '';
    F.innerHTML = `<div class="types" role="group" aria-label="Tipos de dirección">${TYPES.map(x => `<button class="tbtn" type="button" data-t="${x.k}">${x.name}</button>`).join('')}</div>`;
    F.className = 'fields wide';
    F.querySelectorAll('[data-t]').forEach(b => b.onclick = () => checkTipo(b));
    $('#strip').innerHTML = ''; $('#check').hidden = true;
  }
  if (mode === 'sub'){
    const s = genSub(); cur = s;
    if (s.ask === 'count'){
      const pref = short6(s.g);
      $('#plbl').textContent = 'Cuántas subredes salen';
      $('#big').textContent = pref + '/' + s.L;
      $('#given').innerHTML = `Te dan un <b>/${s.L}</b>. ¿Cuántas subredes <b>/${s.M}</b> puedes hacer?`;
      F.innerHTML = field('a1','Bits que usas para subredes','') + field('a2','Número de subredes','Vale 2^n');
      $('#strip').innerHTML = stripHTML(s.g, subCls(s.L, s.M), 'La dirección, cifra a cifra (cada cifra son 4 bits):') + subLegend(s.L, s.M);
    } else {
      const pref = short6(s.given);
      $('#plbl').textContent = 'La subred número N';
      $('#big').textContent = pref + '/' + s.L;
      $('#given').innerHTML = `¿Cuál es la <b>${fmt(s.N)}.ª subred /${s.M}</b>? (La 1.ª es la que empieza igual que el prefijo.)`;
      F.className = 'fields wide';
      F.innerHTML = field('a1', `Prefijo de la subred /${s.M} (forma corta o completa)`, 'Ej.: 2001:ACAD:1234:1A::');
      const hidden = s.given.slice();
      $('#strip').innerHTML = stripHTML(hidden, subCls(s.L, s.M), 'Las cifras naranjas son las que tienes que calcular:').replace(/<div class="n s">[0-9A-F]<\/div>/g, '<div class="n s">?</div>') + subLegend(s.L, s.M);
    }
  }
  F.querySelectorAll('input').forEach(i => {
    i.addEventListener('keydown', e => { if (e.key === 'Enter') check(); });
    i.addEventListener('input', () => { i.classList.remove('ok','bad'); i.removeAttribute('aria-invalid'); });
  });
}

/* ---------- checking ---------- */
function mark(el, ok){ el.classList.remove('ok','bad'); el.classList.add(ok ? 'ok' : 'bad'); el.setAttribute('aria-invalid', String(!ok)); }
function feedback(good, title, items){
  $('#fb').className = 'fb ' + (good ? 'good' : 'warn');
  $('#fb').innerHTML = `<p>${title}</p>` + (items && items.length ? `<ul>${items.map(i => `<li>${i}</li>`).join('')}</ul>` : '');
}
function win(extra){
  if (!solvedNow){ solvedNow = true; running = false; solved++; store.set('ipv6gen.solved', String(solved)); $('#solved').textContent = solved; }
  feedback(true, '¡Correcto! En ' + mmss(Date.now() - t0) + '.', extra);
  showSolution(false);
}
function firstDiff(a, b){ for (let i = 0; i < 8; i++) if (a[i] !== b[i]) return i; return -1; }

function gradeAbrev(ans, g){
  const p = parse6(ans);
  if (p.err) return {ok:false, title:p.err, items:[]};
  const d = firstDiff(p.groups, g);
  if (d >= 0) return {ok:false, title:'Esa no es la misma dirección.', items:[`El ${ORD[d]} grupo debería ser <code>${H4(g[d])}</code> y tu respuesta da <code>${H4(p.groups[d])}</code>.`, 'Recuerda: el <code>::</code> se rellena con los grupos de ceros que faltan hasta 8. Mira cómo queda tu respuesta en las cajas de arriba.']};
  const items = [], notes = [];
  const lead = p.parts.filter(x => x !== null && x.length > 1 && x[0] === '0');
  if (lead.length) items.push(`Regla 1: te faltan ceros a la izquierda por quitar en ${[...new Set(lead)].map(x => '<code>'+esc(x.toUpperCase())+'</code>').join(', ')}.`);
  const runs = zeroRuns(g); const maxLen = Math.max(0, ...runs.map(r => r.len));
  if (maxLen >= 2){
    if (!p.dc) items.push(`Regla 2: falta el <code>::</code>. Hay una racha de ${maxLen} grupos de ceros seguidos que se puede quitar.`);
    else if (p.dc.len < maxLen) items.push(`Regla 2: el <code>::</code> tiene que ir en la racha de ceros más larga, que es de ${maxLen} grupos. El tuyo solo quita ${p.dc.len}.`);
    else { const firstMax = runs.find(r => r.len === maxLen); if (firstMax.start !== p.dc.start) notes.push('Había dos rachas igual de largas. Valen las dos; la norma (RFC 5952) recomienda comprimir la primera.'); }
  } else if (maxLen === 1 && p.dc){
    notes.push('Vale (así lo hace Cisco), aunque la norma RFC 5952 recomienda no usar <code>::</code> para un solo grupo de ceros.');
  }
  if (items.length) return {ok:false, title:'La dirección es la misma, pero aún se puede acortar más.', items};
  return {ok:true, notes};
}
function gradeExpand(ans, g){
  const p = parse6(ans);
  if (p.err) return {ok:false, title:p.err, items:[]};
  const items = [];
  if (p.dc) items.push('En la forma completa no hay <code>::</code>: escribe los 8 grupos.');
  const short = p.parts.filter(x => x !== null && x.length !== 4);
  if (!p.dc && short.length) items.push(`Cada grupo lleva 4 cifras: pon los ceros a la izquierda en ${[...new Set(short)].map(x => '<code>'+esc(x.toUpperCase())+'</code>').join(', ')}.`);
  const d = firstDiff(p.groups, g);
  if (d >= 0) items.unshift(`El ${ORD[d]} grupo debería ser <code>${H4(g[d])}</code> y tú tienes <code>${H4(p.groups[d])}</code>. Cuenta cuántos grupos de ceros vale el <code>::</code>: los que faltan hasta 8.`);
  if (items.length) return {ok:false, title: d >= 0 ? 'No es la misma dirección.' : 'Es la misma dirección, pero no está en forma completa.', items};
  return {ok:true};
}
function gradeCount(bitsAns, nAns, s){
  const res = {bitsOk: Number(String(bitsAns).trim()) === s.bits, nOk: parseCount(nAns) === s.n, items:[]};
  if (!res.bitsOk) res.items.push(`Bits de subred: es la diferencia entre los dos prefijos, /${s.M} − /${s.L}.`);
  if (!res.nOk) res.items.push('Subredes: 2 elevado a los bits de subred. Cada cifra hexadecimal (nibble) son 4 bits, así que cada cifra multiplica por 16.');
  return res;
}
function gradeNth(ans, s){
  const p = parse6(ans);
  if (p.err) return {ok:false, title:p.err, items:[]};
  if (p.len !== null && p.len !== s.M) return {ok:false, title:`El prefijo de la subred es /${s.M}, no /${p.len}.`, items:[]};
  for (let i = 0; i < 3; i++) if (p.groups[i] !== s.ans[i]) return {ok:false, title:'Los tres primeros grupos (el prefijo que te dan) no se tocan.', items:[`El ${ORD[i]} grupo tiene que seguir siendo <code>${H4(s.ans[i])}</code>.`]};
  if (p.groups.slice(4).some(x => x !== 0)) return {ok:false, title:'La subred se escribe con el ID de interfaz a cero.', items:['Los grupos 5 a 8 tienen que ser 0 (o quitarlos con <code>::</code>).']};
  const u = p.groups[3];
  if (u === s.g3) return {ok:true};
  const items = []; const k = s.N - 1;
  const step = s.v === '48-52' ? 0x1000 : s.v === '52-56' ? 0x100 : 1;
  if (u === s.g3base + s.N * step) items.push(`Te has pasado en una: la 1.ª subred es la 0, así que la ${fmt(s.N)}.ª es la ${fmt(k)}.`);
  else if (parseInt(String(k), 16) * step + s.g3base === u && k >= 10) items.push(`Has puesto ${k} tal cual, en decimal. Hay que pasarlo a hexadecimal: ${k} = ${HX(k)}.`);
  else if ((s.v === '48-52' || s.v === '52-56') && u === s.g3base + k) items.push(`Con /${s.M}, el número va en la cifra ${s.M/4} de la dirección (la ${s.v === '48-52' ? '1.ª' : '2.ª'} del 4.º grupo), no al final.`);
  else items.push(`El 4.º grupo no es correcto. Resta 1 a ${fmt(s.N)}, pásalo a hexadecimal y colócalo en las cifras naranjas.`);
  return {ok:false, title:'Casi: falla el 4.º grupo.', items};
}

function check(){
  if (mode === 'abrev'){ const el = $('#a1'); const r = gradeAbrev(el.value, cur.g); mark(el, r.ok); if (r.ok) win(r.notes); else feedback(false, r.title, r.items); }
  if (mode === 'expand'){ const el = $('#a1'); const r = gradeExpand(el.value, cur.g); mark(el, r.ok); if (r.ok) win(); else feedback(false, r.title, r.items); }
  if (mode === 'sub'){
    if (cur.ask === 'count'){ const r = gradeCount($('#a1').value, $('#a2').value, cur); mark($('#a1'), r.bitsOk); mark($('#a2'), r.nOk); if (r.bitsOk && r.nOk) win(); else feedback(false, 'Revisa lo que está en rojo.', r.items); }
    else { const el = $('#a1'); const r = gradeNth(el.value, cur); mark(el, r.ok); if (r.ok) win(); else feedback(false, r.title, r.items); }
  }
}
function checkTipo(btn){
  if (solvedNow) return;
  const k = btn.dataset.t;
  if (k === cur.k){ btn.classList.add('ok'); win([TNAME[k].why]); }
  else { btn.classList.add('bad'); feedback(false, `No es ${TNAME[k].name}.`, [`${TNAME[k].name} va de ${TNAME[k].range}. Mira el 1.er grupo, <code>${H4(cur.g[0])}</code>, y compáralo con los rangos de la chuleta.`]); }
}

/* ---------- hints ---------- */
function hint(){
  hintStep++;
  let msg = '';
  if (mode === 'abrev'){
    const runs = zeroRuns(cur.g); const maxLen = Math.max(0, ...runs.map(r => r.len));
    msg = hintStep === 1 ? 'Primero la regla 1: en cada grupo, quita los ceros de la izquierda (nunca los de la derecha).'
      : maxLen >= 2 ? `Ahora la regla 2: la racha de ceros más larga tiene ${maxLen} grupos y empieza en el ${ORD[runs.find(r => r.len === maxLen).start]} grupo. Cámbiala por <code>::</code>.`
      : 'Aquí no hay dos grupos de ceros seguidos, así que con la regla 1 basta.';
  }
  if (mode === 'expand'){
    const p = parse6(cur.shown); const present = p.parts.filter(x => x !== null).length;
    msg = hintStep === 1 ? (p.dc ? `Cuenta los grupos que ves: hay ${present}. El <code>::</code> vale los que faltan hasta 8.` : 'No hay :: : solo tienes que poner ceros a la izquierda hasta tener 4 cifras en cada grupo.')
      : (p.dc ? `Así que el <code>::</code> son ${8 - present} grupos de <code>0000</code>. Después, completa cada grupo hasta 4 cifras.` : 'Por ejemplo, FE pasa a ser 00FE.');
  }
  if (mode === 'tipo') msg = `Fíjate solo en el 1.er grupo: <code>${H4(cur.g[0])}</code>. En binario: <code>${bin16(cur.g[0])}</code>. Compáralo con los rangos de la chuleta.`;
  if (mode === 'sub'){
    if (cur.ask === 'count') msg = hintStep === 1 ? `Bits de subred = ${cur.M} − ${cur.L}.` : `Son ${cur.bits} bits: 2 elevado a ${cur.bits}. Cada cifra hexadecimal son 4 bits y multiplica por 16.`;
    else { const k = cur.N - 1; msg = hintStep === 1 ? `La 1.ª subred es la 0, así que la ${fmt(cur.N)}.ª es la número ${fmt(k)}. Pásalo a hexadecimal.` : `${fmt(k)} en hexadecimal es <code>${HX(k)}</code>. Ahora colócalo en las cifras naranjas${cur.v === '48-52' || cur.v === '52-56' ? ' (una sola cifra)' : ', rellenando con ceros a la izquierda'}.`; }
  }
  feedback(false, 'Pista ' + hintStep, [msg]);
  $('#fb').className = 'fb';
}

/* ---------- solution ---------- */
function hexSteps(k){
  if (k < 16) return `${k} es menor que 16, así que es una sola cifra: <code>${HX(k)}</code>.`;
  const parts = []; let n = k; const digits = [];
  while (n > 0){ const q = Math.floor(n/16), r = n % 16; parts.push(`${n} ÷ 16 = ${q}, resto ${r}${r>9 ? ' ('+HX(r)+')' : ''}`); digits.unshift(HX(r)); n = q; }
  return parts.join('; ') + `. Los restos de abajo arriba: <code>${digits.join('')}</code>.`;
}
function showSolution(reveal = true){
  running = false;
  const T = $('#soltable'), S = $('#steps'), ST = $('#solstrip');
  let rows = [], steps = [];
  if (mode === 'abrev' || mode === 'expand'){
    const g = cur.g; const r1 = g.map(HX).join(':'); const sh = short6(g);
    rows = [['Forma completa', full6(g)], ['Regla 1 (sin ceros a la izquierda)', r1], ['Reglas 1 y 2 (la más corta)', sh]];
    const runs = zeroRuns(g); const maxLen = Math.max(0, ...runs.map(r => r.len));
    if (mode === 'abrev'){
      steps.push('Regla 1: en cada grupo, quita los ceros de la izquierda. <code>0000</code> se queda en <code>0</code>.');
      if (maxLen >= 2){ const fm = runs.find(r => r.len === maxLen); steps.push(`Regla 2: la racha de ceros más larga es de ${maxLen} grupos (del ${ORD[fm.start]} al ${ORD[fm.start+maxLen-1]}). Se cambia por <code>::</code>.`); if (runs.filter(r => r.len === maxLen).length > 1) steps.push('Había otra racha igual de larga: también vale comprimir esa, aunque la norma recomienda la primera.'); }
      else if (maxLen === 1) steps.push('Solo hay grupos de ceros sueltos. Puedes dejarlos como 0 o usar :: en uno (Cisco lo acepta; la norma recomienda no hacerlo).');
    } else {
      const p = parse6(cur.shown); const present = p.parts.filter(x => x !== null).length;
      if (p.dc) steps.push(`Hay ${present} grupos escritos, así que el <code>::</code> vale ${8-present} grupos de <code>0000</code>.`);
      steps.push('Cada grupo se completa con ceros a la izquierda hasta tener 4 cifras.');
    }
    ST.innerHTML = stripHTML(g, (gi) => g[gi] === 0 ? 'z' : '', 'Los 8 grupos (en gris, los que son todo ceros):');
  }
  if (mode === 'tipo'){
    const t = TNAME[cur.k];
    rows = [['Dirección', cur.text], ['1.er grupo', H4(cur.g[0])], ['En binario', bin16(cur.g[0])], ['Tipo', t.name], ['Rango', t.range]];
    steps = [`El tipo lo marcan los primeros bits. ${t.name} empieza por <code>${t.bits}</code>: ${t.range}.`, t.why];
    if (cur.k === 'link' && cur.g[0] !== 0xFE80) steps.push(`Ojo: ${H4(cur.g[0])} no es FE80, pero está entre FE80 y FEBF, así que también es link-local.`);
    if (cur.k === 'embed' && cur.g[5] === 0xFFFF) steps.push(`Los últimos 32 bits son una IPv4: ${cur.g[6]>>8}.${cur.g[6]&255}.${cur.g[7]>>8}.${cur.g[7]&255}.`);
    ST.innerHTML = '';
  }
  if (mode === 'sub'){
    if (cur.ask === 'count'){
      rows = [['Prefijo que te dan', '/' + cur.L], ['Prefijo de las subredes', '/' + cur.M], ['Bits de subred', `${cur.M} − ${cur.L} = ${cur.bits}`], ['Cifras hexadecimales (nibbles)', String(cur.bits/4)], ['Subredes', `2^${cur.bits} = ${fmt(cur.n)}`]];
      steps = [`Bits de subred: ${cur.M} − ${cur.L} = ${cur.bits}.`, `Subredes: 2^${cur.bits} = ${fmt(cur.n)}.`, `Atajo: son ${cur.bits/4} cifras hexadecimales y cada una da 16 opciones: ${Array(cur.bits/4).fill('16').join(' × ')} = ${fmt(cur.n)}.`];
      ST.innerHTML = stripHTML(cur.g, subCls(cur.L, cur.M), 'Las cifras naranjas son las que cambian de una subred a otra:') + subLegend(cur.L, cur.M);
    } else {
      const k = cur.N - 1;
      const sh = short6(cur.ans);
      rows = [['Prefijo que te dan', short6(cur.given) + '/' + cur.L], ['Subred que te piden', `la ${fmt(cur.N)}.ª → número ${fmt(k)}`], [`${fmt(k)} en hexadecimal`, HX(k)], ['Subred (completa)', full6(cur.ans) + '/' + cur.M], ['Subred (corta)', sh + '/' + cur.M]];
      steps = [`La 1.ª subred es la 0, así que la ${fmt(cur.N)}.ª es la ${fmt(k)}.`, hexSteps(k)];
      if (cur.v === '48-52' || cur.v === '52-56') steps.push(`Con /${cur.M}, la subred ocupa una sola cifra: la ${cur.v === '48-52' ? '1.ª' : '2.ª'} del 4.º grupo. Las de detrás quedan a 0.`);
      else steps.push(`Se escribe en las cifras naranjas del 4.º grupo, con ceros a la izquierda si hace falta: <code>${H4(cur.g3)}</code>.`);
      steps.push(`Resultado: <code>${sh}/${cur.M}</code>.`);
      ST.innerHTML = stripHTML(cur.ans, subCls(cur.L, cur.M), 'La subred, con las cifras de subred en naranja:') + subLegend(cur.L, cur.M);
    }
  }
  T.innerHTML = rows.map(r => `<tr><th scope="row">${r[0]}</th><td>${esc(r[1])}</td></tr>`).join('');
  S.innerHTML = steps.map(s => `<li>${s}</li>`).join('');
  $('#sol').hidden = false;
  if (reveal){ $('#check').hidden = true; $('#hint').hidden = true; if (!solvedNow) { solvedNow = true; feedback(false, 'Aquí tienes la solución. Este no cuenta como resuelto: prueba con otro.', []); $('#fb').className = 'fb'; } }
}

/* ---------- cheat sheet ---------- */
$('#cheattypes').innerHTML = '<tr><th scope="col">Tipo</th><th scope="col">Rango</th></tr>' + TYPES.map(t => `<tr><td>${t.name}</td><td>${esc(t.range)}</td></tr>`).join('');
$('#cheatsub').innerHTML = '<tr><th scope="col">Te dan</th><th scope="col">Subredes /64</th></tr>' + [[48,'65.536 (2^16)'],[52,'4.096 (2^12)'],[56,'256 (2^8)'],[60,'16 (2^4)'],[64,'1']].map(r => `<tr><td>/${r[0]}</td><td>${r[1]}</td></tr>`).join('') + '<tr><td colspan="2" class="nota-tabla">Cada cifra hexadecimal (nibble) son 4 bits: cada una multiplica por 16.</td></tr>';

/* ---------- wiring ---------- */
document.querySelectorAll('#modes .pill').forEach(b => b.onclick = () => setMode(b.dataset.mode));
$('#check').onclick = check;
$('#hint').onclick = hint;
$('#show').onclick = () => showSolution(true);
$('#new').onclick = newProblem;
setInterval(() => { if (running) $('#time').textContent = mmss(Date.now() - t0); }, 1000);
setMode(mode);
