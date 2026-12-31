// Generador de averías de red
// La lógica la escribió Claude para Marcos. Se carga solo en su página.
// Hay una red pequeña con una sola cosa mal. Los comandos no llevan la
// respuesta escrita: cada ping se calcula siguiendo el paquete de ida y vuelta.
const ri = (a,b) => a + Math.floor(Math.random()*(b-a+1));
const pick = a => a[Math.floor(Math.random()*a.length)];
const toStr = n => [Math.floor(n/16777216)%256, Math.floor(n/65536)%256, Math.floor(n/256)%256, n%256].join('.');
const toInt = s => { const m = String(s).trim().match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/); if (!m) return null; const p = m.slice(1).map(Number); if (p.some(x => x > 255)) return null; return p[0]*16777216 + p[1]*65536 + p[2]*256 + p[3]; };
const maskOf = p => 4294967296 - 2**(32-p);
const netOf = (ip,p) => ip - ip % 2**(32-p);
const bcOf = (ip,p) => netOf(ip,p) + 2**(32-p) - 1;
const enRed = (ip,de,p) => netOf(ip,p) === netOf(de,p);
const util = (ip,p) => ip !== netOf(ip,p) && ip !== bcOf(ip,p);
const mezclar = a => a.map(x => [Math.random(), x]).sort((x,y) => x[0]-y[0]).map(x => x[1]);

const WEB = 'intranet.lan';
const PCS = ['PC1','PC2','PC3'], HOSTS = [...PCS,'SRV'], SITIOS = ['PC1','PC2','SW1','R1','SW2','PC3','SRV'];
const NOMBRE = {PC1:'PC1', PC2:'PC2', PC3:'PC3', SRV:'el servidor', SW1:'SW1', SW2:'SW2', R1:'R1'};
const FALLOS = {
  ip:'La IP está mal', mascara:'La máscara está mal', enlace:'La puerta de enlace está mal', dns:'El servidor DNS está mal',
  repetida:'Tiene la misma IP que otro equipo', apagado:'Un puerto está apagado', vlan:'Un puerto está en otra VLAN',
};
// Lo que se puede romper. La clave dice qué pasa y «en» si es cosa de los equipos o de la red
const AVERIAS = { ip:'equipos', mascara:'equipos', enlace:'equipos', dns:'equipos', repetida:'equipos', apagado:'red', iprouter:'red', vlan:'red' };
const ZONAS = [['Aula','Oficina'],['Taller','Secretaría'],['Ventas','Almacén'],['Recepción','Taller']];

/* ── La red ── */
function crearRed(subredes){
  const [za, zb] = pick(ZONAS);
  let a, b, p = 24;
  if (subredes){
    p = ri(25,28);
    const base = 3232235520 + ri(1,254)*256, S = 2**(32-p), n = 256/S, i = ri(0,n-1);
    let j; do { j = ri(0,n-1); } while (j === i);
    a = base + i*S; b = base + j*S;
  } else {
    const [x,y] = mezclar([10,20,30,40,50,60]);
    a = 3232235520 + x*256; b = 3232235520 + y*256;
  }
  const alFinal = subredes && Math.random() < .4;
  const [va,vb] = subredes ? mezclar([10,20,30,40,50]) : [Math.floor(a/256)%256, Math.floor(b/256)%256];
  const zona = (nombre,red,vlan) => ({nombre, red, p, vlan, gw: alFinal ? bcOf(red,p)-1 : red+1});
  const A = zona(za,a,va), B = zona(zb,b,vb);
  const libres = z => { const l = []; for (let ip = z.red+1; ip < bcOf(z.red,p); ip++) if (ip !== z.gw) l.push(ip); return mezclar(l); };
  const la = libres(A), lb = libres(B);
  const host = (ip,z,sw,puerto) => ({tipo:'host', ip, p, gw:z.gw, dns:lb[1], sw, puerto});
  return {
    zonas:[A,B], dns:lb[1], sobran:{A:la.slice(2), B:lb.slice(2)}, copia:null,
    PC1:host(la[0],A,'SW1','Fa0/1'), PC2:host(la[1],A,'SW1','Fa0/2'), PC3:host(lb[0],B,'SW2','Fa0/1'), SRV:host(lb[1],B,'SW2','Fa0/2'),
    R1:{tipo:'router', bocas:[{n:'0/0', ip:A.gw, p, on:true, sw:'SW1', puerto:'Gi0/1'},{n:'0/1', ip:B.gw, p, on:true, sw:'SW2', puerto:'Gi0/1'}]},
    SW1:{vlans:{'Fa0/1':va,'Fa0/2':va,'Gi0/1':va}}, SW2:{vlans:{'Fa0/1':vb,'Fa0/2':vb,'Gi0/1':vb}},
  };
}
const zonaDe = (red,d) => red.zonas[['PC1','PC2','SW1'].includes(d) ? 0 : 1];
const vlanDe = (red,x) => red[x.sw].vlans[x.puerto];

// Todo lo que tiene IP y está enchufado al mismo switch y en la misma VLAN
function vecinos(red, x){
  const l = [...HOSTS.map(h => ({de:h, x:red[h]})), ...red.R1.bocas.filter(b => b.on).map(b => ({de:'R1', x:b}))];
  return l.filter(v => v.x !== x && v.x.sw === x.sw && vlanDe(red,v.x) === vlanDe(red,x));
}
// ¿Quién contesta a «quién tiene esta IP»? Si hay dos, la original gana a la copia
function arp(red, x, ip){
  const l = vecinos(red,x).filter(v => v.x.ip === ip);
  return l.find(v => v.de !== red.copia) || l[0] || null;
}
function porRouter(red, dst, entra){
  if (red.R1.bocas.some(b => b.on && b.ip === dst)) return {ok:true, en:'R1'};
  const sale = red.R1.bocas.find(b => b.on && enRed(dst,b.ip,b.p));
  if (!sale) return {ok:false, por:'router', entra};
  const v = arp(red,sale,dst);
  return v ? {ok:true, en:v.de, salto:true, sale} : {ok:false, por:'lejos'};
}
function enviar(red, d, dst){
  if (d === 'R1') return porRouter(red,dst,null);
  const x = red[d];
  if (dst === x.ip) return {ok:true, en:d};
  const local = enRed(dst,x.ip,x.p);
  if (!local && !enRed(x.gw,x.ip,x.p)) return {ok:false, por:'cerca'};
  const v = arp(red, x, local ? dst : x.gw);
  if (!v) return {ok:false, por:'cerca'};
  if (v.x.ip === dst) return {ok:true, en:v.de};
  return v.de === 'R1' ? porRouter(red,dst,v.x) : {ok:false, por:'lejos'};
}
// Un ping sale bien si el paquete llega y además la respuesta sabe volver al mismo equipo
function ping(red, d, dst){
  const ida = enviar(red,d,dst);
  if (!ida.ok){
    if (ida.por === 'router' && ida.entra){
      const v = porRouter(red, red[d].ip, null);
      return v.ok && v.en === d ? {ok:false, que:'router', de:ida.entra.ip} : {ok:false, que:'tiempo'};
    }
    return {ok:false, que: ida.por === 'cerca' ? 'cerca' : 'tiempo'};
  }
  if (ida.en === d) return {ok:true, ttl:128};
  const origen = d === 'R1' ? ida.sale?.ip : red[d].ip;
  const vuelta = enviar(red, ida.en, origen);
  if (!vuelta.ok || vuelta.en !== d) return {ok:false, que:'tiempo'};
  return {ok:true, ttl: ida.en === 'R1' ? 255 : ida.salto && d !== 'R1' ? 127 : 128};
}
const resuelve = (red,d) => red[d].dns === red.dns && enviar(red,d,red.dns).en === 'SRV' && ping(red,d,red.dns).ok;

/* ── La avería ── */
function romper(red, clase){
  const z = d => zonaDe(red,d), f = {clase, tipo: clase === 'iprouter' ? 'ip' : clase};
  const usada = ip => HOSTS.some(h => red[h].ip === ip) || red.zonas.some(q => q.gw === ip);
  if (clase === 'ip'){
    f.d = pick(PCS); const x = red[f.d], q = z(f.d); f.bien = x.ip;
    let ip;
    do {
      if (q.p === 24) ip = 3232235520 + pick([red.zonas.find(o => o !== q).red/256%256, ri(1,254)])*256 + x.ip%256;
      else ip = netOf(q.red,24) + ri(1,254);
    } while (enRed(ip,q.red,q.p) || !util(ip,q.p) || usada(ip));
    x.ip = ip; f.mal = ip;
  }
  if (clase === 'mascara'){
    const ops = [];
    for (const d of HOSTS) for (let p = z(d).p+1; p <= Math.min(30, z(d).p+3); p++) if (!enRed(z(d).gw,red[d].ip,p) && util(red[d].ip,p)) ops.push([d,p]);
    if (!ops.length) return null;
    [f.d, f.mal] = pick(ops); f.bien = red[f.d].p; red[f.d].p = f.mal;
  }
  if (clase === 'enlace'){
    f.d = pick(HOSTS); const q = z(f.d), otra = red.zonas.find(o => o !== q); f.bien = q.gw;
    f.mal = Math.random() < .3 ? otra.gw : pick(red.sobran[q === red.zonas[0] ? 'A' : 'B'].slice(0,40)); red[f.d].gw = f.mal;
  }
  if (clase === 'dns'){
    f.d = pick(PCS); f.bien = red.dns; const B = red.zonas[1];
    f.mal = pick([z(f.d).gw, pick(red.sobran.B.slice(0,40)), 134744072, B.gw]); red[f.d].dns = f.mal;
  }
  if (clase === 'repetida'){
    [f.d, f.original] = pick([['PC1','PC2'],['PC2','PC1'],['PC3','SRV']]); f.bien = red[f.d].ip; f.mal = red[f.original].ip;
    red[f.d].ip = f.mal; red.copia = f.d; f.vale = [f.d, f.original];
  }
  if (clase === 'apagado' || clase === 'iprouter'){
    f.d = 'R1'; const i = ri(0,1); f.boca = red.R1.bocas[i]; f.zona = red.zonas[i];
    if (clase === 'apagado') f.boca.on = false;
    else {
      f.bien = f.boca.ip;
      f.mal = Math.random() < .7 || f.zona.p !== 24 ? pick(red.sobran[i ? 'B' : 'A'].slice(0,40)) : f.bien + pick([-256,256]);
      if (red.zonas.some(o => enRed(f.mal,o.red,o.p) && o !== f.zona)) return null;
      f.boca.ip = f.mal;
    }
  }
  if (clase === 'vlan'){
    f.de = pick(HOSTS); f.d = red[f.de].sw; f.puerto = red[f.de].puerto; f.bien = red[f.d].vlans[f.puerto];
    f.mal = pick([1, red.zonas.find(o => o.vlan !== f.bien).vlan]); red[f.d].vlans[f.puerto] = f.mal; f.vale = [f.d, f.de];
  }
  f.vale ??= [f.d];
  return f;
}
function reparar(red, f){
  const x = red[f.d];
  if (f.clase === 'ip' || f.clase === 'repetida') { x.ip = f.bien; red.copia = null; }
  if (f.clase === 'mascara') x.p = f.bien;
  if (f.clase === 'enlace') x.gw = f.bien;
  if (f.clase === 'dns') x.dns = f.bien;
  if (f.clase === 'apagado') f.boca.on = true;
  if (f.clase === 'iprouter') f.boca.ip = f.bien;
  if (f.clase === 'vlan') x.vlans[f.puerto] = f.bien;
}
// El aviso es siempre algo que falla de verdad en esa red
function quejas(red, f){
  const l = [];
  for (const d of PCS) for (const a of HOSTS){
    if (a === d) continue;
    if (f.clase === 'repetida' && red[d].ip === red[a].ip) continue;
    const va = ping(red,d,red[a].ip).ok;
    if (!va) l.push({d, a});
    if (a === 'SRV' && !resuelve(red,d)) l.push({d, a, web:true});
  }
  return f.clase === 'dns' ? l.filter(q => q.web) : l;
}
function nuevaAveria(subredes, donde, anterior){
  const clases = Object.keys(AVERIAS).filter(c => (donde === 'mix' || AVERIAS[c] === donde) && c !== anterior);
  for (;;){
    const red = crearRed(subredes), f = romper(red, pick(clases));
    if (!f) continue;
    const l = quejas(red,f);
    if (l.length) return {red, f, queja:pick(l)};
  }
}

/* ── Los comandos ── */
const pad = (t,n) => String(t).padEnd(n);
function textoPing(red, d, destino){
  let ip = toInt(destino), cab;
  if (ip === null){
    if (destino.toLowerCase() !== WEB || !resuelve(red,d)) return `La solicitud de ping no pudo encontrar el host ${destino}. Compruebe el nombre y vuelva a intentarlo.`;
    ip = red.dns; cab = `Haciendo ping a ${WEB} [${toStr(ip)}] con 32 bytes de datos:`;
  }
  const r = ping(red,d,ip), s = toStr(ip);
  const linea = r.ok ? `Respuesta desde ${s}: bytes=32 tiempo<1m TTL=${r.ttl}` : r.que === 'tiempo' ? 'Tiempo de espera agotado para esta solicitud.' : `Respuesta desde ${toStr(r.que === 'router' ? r.de : red[d].ip)}: Host de destino inaccesible.`;
  const llegan = r.ok || r.que !== 'tiempo' ? 4 : 0;
  return `${cab || `Haciendo ping a ${s} con 32 bytes de datos:`}\n${Array(4).fill(linea).join('\n')}\n\nPaquetes: enviados = 4, recibidos = ${llegan}, perdidos = ${4-llegan}`;
}
// En una pantalla estrecha van sin los puntos, para que cada dato quepa en su línea
function textoIpconfig(red, d, todo, estrecha){
  const x = red[d], l = (t,v) => estrecha ? `${t}: ${v}` : `   ${(t+' ').padEnd(33,'. ').slice(0,33)}: ${v}`;
  return ['Configuración IP de Windows','', ...(todo ? [l('Nombre de host',d === 'SRV' ? 'SERVIDOR' : d),''] : []), 'Adaptador de Ethernet:','', l('Dirección IPv4',toStr(x.ip)), l('Máscara de subred',toStr(maskOf(x.p))), l(estrecha ? 'Puerta de enlace' : 'Puerta de enlace predeterminada',toStr(x.gw)), ...(todo ? [l('Servidores DNS',toStr(x.dns))] : [])].join('\n');
}
function textoNslookup(red, d, n){
  const bien = resuelve(red,d), s = toStr(red[d].dns);
  if (bien) return `Servidor:  UnKnown\nAddress:  ${s}\n\n${n === WEB ? `Nombre:  ${WEB}\nAddress:  ${toStr(red.dns)}` : `*** UnKnown no encuentra ${n}: Non-existent domain`}`;
  return `DNS request timed out.\n    timeout was 2 seconds.\nServidor:  UnKnown\nAddress:  ${s}\n\n*** Se agotó el tiempo de espera de la solicitud a UnKnown`;
}
function textoInterfaces(red){
  const f = (n,ip,on) => pad('GigabitEthernet'+n,23) + pad(ip,16) + pad('YES',4) + pad(ip === 'unassigned' ? 'unset' : 'manual',7) + pad(on ? 'up' : 'administratively down',22) + (on ? 'up' : 'down');
  return [pad('Interface',23)+pad('IP-Address',16)+pad('OK?',4)+pad('Method',7)+pad('Status',22)+'Protocol', ...red.R1.bocas.map(b => f(b.n,toStr(b.ip),b.on)), f('0/2','unassigned',false)].join('\n');
}
function textoVlans(red, sw){
  const v = red[sw].vlans, todos = [...Array(24)].map((_,i) => 'Fa0/'+(i+1)).concat('Gi0/1','Gi0/2');
  const nombre = z => z.nombre.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase();
  const filas = [[1,'default'], ...red.zonas.map(z => [z.vlan,nombre(z)]).sort((a,b) => a[0]-b[0])];
  const out = [pad('VLAN',5)+pad('Name',14)+pad('Status',10)+'Ports', '---- ------------- --------- -------------------------------'];
  for (const [id,n] of filas){
    const ps = todos.filter(x => (v[x] ?? 1) === id), g = [];
    for (let i=0; i<ps.length; i+=4) g.push(ps.slice(i,i+4).join(', '));
    out.push(pad(id,5)+pad(n,14)+pad('active',10)+(g[0] || ''), ...g.slice(1).map(t => pad('',29)+t));
  }
  return out.join('\n');
}
function textoPingRouter(red, ip){
  const ok = ping(red,'R1',ip).ok;
  return `Sending 5, 100-byte ICMP Echos to ${toStr(ip)}, timeout is 2 seconds:\n${ok ? '!!!!!' : '.....'}\nSuccess rate is ${ok ? '100 percent (5/5)' : '0 percent (0/5)'}`;
}
const AYUDA = {
  host:`Aquí funcionan:\n  ipconfig            IP, máscara y puerta de enlace\n  ipconfig /all       lo mismo y además el DNS\n  ping 192.168.1.1    prueba si llega a una IP\n  ping ${WEB}   prueba si llega por nombre\n  nslookup ${WEB}   pregunta solo al DNS`,
  R1:'Aquí funcionan:\n  show ip interface brief    la IP y el estado de cada puerto\n  ping 192.168.1.1           prueba si llega a una IP',
  SW:'Aquí funciona:\n  show vlan brief    qué puertos hay en cada VLAN',
};
const clave = d => d === 'R1' ? 'R1' : d.startsWith('SW') ? 'SW' : 'host';
// Entiende los comandos abreviados de Cisco: «sh ip int br» es «show ip interface brief»
const abrevia = (t, entero, min) => { const a = t.split(' '), b = entero.split(' '), m = min.split(' '); return a.length === b.length && a.every((x,i) => b[i].startsWith(x) && x.length >= m[i].length); };
function ejecutar(red, d, texto, estrecha){
  const t = texto.trim().replace(/\s+/g,' '), m = t.toLowerCase(), k = clave(d);
  if (/^(\?|help|ayuda)$/.test(m)) return {sale:AYUDA[k]};
  const p = m.match(/^ping (?:-\w+ )*(\S+)/);
  if (k === 'host'){
    if (/^ipconfig ?\/all$/.test(m)) return {sale:textoIpconfig(red,d,true,estrecha), cuenta:true};
    if (m === 'ipconfig') return {sale:textoIpconfig(red,d,false,estrecha), cuenta:true};
    if (p) return {sale:textoPing(red,d,p[1]), cuenta:true};
    if (m === 'ping') return {sale:'Escribe a quién: ping y una IP, o un nombre.'};
    const n = m.match(/^nslookup (\S+)$/);
    if (n) return {sale:textoNslookup(red,d,n[1]), cuenta:true};
    return {sale:`"${t.split(' ')[0]}" no se reconoce como un comando interno o externo.\nEscribe ? para ver los que hay.`};
  }
  if (/^(en|enable|exit|end)$/.test(m)) return {sale:''};
  if (/^(conf|int|no |ip |switchport|shut)/.test(m)) return {sale:'Aquí solo se mira. Cuando sepas qué falla, dilo en el diagnóstico.'};
  if (k === 'R1'){
    if (abrevia(m,'show ip interface brief','sh ip int br')) return {sale:textoInterfaces(red), cuenta:true, ancho:true};
    if (p && toInt(p[1]) !== null) return {sale:textoPingRouter(red,toInt(p[1])), cuenta:true};
  } else if (abrevia(m,'show vlan brief','sh vl br') || abrevia(m,'show vlan','sh vl')) return {sale:textoVlans(red,d), cuenta:true, ancho:true};
  return {sale:'% Invalid input detected.\nEscribe ? para ver los comandos que hay.'};
}

/* ── Las explicaciones ── */
const boca = f => 'G' + f.boca.n;
const EL = d => d === 'SRV' ? 'El servidor' : d, al = d => d === 'SRV' ? 'al servidor' : 'a ' + d, del = d => d === 'SRV' ? 'del servidor' : 'de ' + d;
const rango = z => `de ${toStr(z.red+1)} a ${toStr(bcOf(z.red,z.p)-1)}`;
function explicar(red, f){
  const z = f.zona || zonaDe(red, f.de || f.d), s = toStr;
  if (f.clase === 'ip') return {
    corto:`${f.d} tenía la ${s(f.mal)}, que no es de su red.`, mal:s(f.mal), bien:`Una IP libre ${rango(z)}. Tenía la ${s(f.bien)}`,
    pasos:[`«ipconfig» en ${f.d}: IP ${s(f.mal)} con máscara ${s(maskOf(z.p))}.`, `La red de ${z.nombre} es ${s(z.red)}/${z.p}, que va ${rango(z)}. La ${s(f.mal)} se queda fuera.`, `Con esa IP, su puerta de enlace (${s(z.gw)}) es de otra red, así que no puede ni salir.`],
    arreglo:`Ponerle a ${f.d} una IP libre de su red.`};
  if (f.clase === 'mascara') return {
    corto:`${EL(f.d)} tenía la máscara ${s(maskOf(f.mal))} (/${f.mal}) en una red /${z.p}.`, mal:`${s(maskOf(f.mal))} (/${f.mal})`, bien:`${s(maskOf(z.p))} (/${z.p})`,
    pasos:[`«ipconfig» en ${NOMBRE[f.d]}: la IP está bien, pero la máscara es ${s(maskOf(f.mal))} y la red es /${z.p}.`, `Con /${f.mal}, cree que su red va solo de ${s(netOf(red[f.d].ip,f.mal))} a ${s(bcOf(red[f.d].ip,f.mal))}.`, `La puerta de enlace, ${s(z.gw)}, le queda fuera de ese trozo y no la puede usar. Con los equipos que caen dentro sí habla, y por eso confunde.`],
    arreglo:`Cambiar la máscara a ${s(maskOf(z.p))}.`};
  if (f.clase === 'enlace') return {
    corto:`${EL(f.d)} mandaba lo de fuera a ${s(f.mal)}, y ahí no hay ningún router.`, mal:s(f.mal), bien:s(f.bien),
    pasos:[`${EL(f.d)} llega a los equipos de su red, pero a los de la otra no. Eso ya señala a la puerta de enlace.`, `«ipconfig» lo confirma: tiene la ${s(f.mal)} y tendría que ser la ${s(f.bien)}.`, 'Para hablar con los de su red no hace falta la puerta de enlace. Solo se usa para salir.'],
    arreglo:`Cambiar la puerta de enlace a ${s(f.bien)}.`};
  if (f.clase === 'dns') return {
    corto:`${f.d} le preguntaba los nombres a ${s(f.mal)}, que no es el servidor DNS.`, mal:s(f.mal), bien:s(f.bien),
    pasos:[`Desde ${f.d}, el ping a ${s(f.bien)} funciona y el ping a ${WEB} no. Si por IP va y por nombre no, es el DNS.`, `«ipconfig /all» enseña el DNS: tiene la ${s(f.mal)} y tendría que ser la ${s(f.bien)}. Con «ipconfig» a secas no sale.`],
    arreglo:`Cambiar el servidor DNS a ${s(f.bien)}.`};
  if (f.clase === 'repetida') return {
    corto:`${f.d} y ${NOMBRE[f.original]} tenían la misma IP, la ${s(f.mal)}.`, mal:`${s(f.mal)}, en los dos`, bien:`Una IP libre ${rango(z)}. ${f.d} tenía la ${s(f.bien)}`,
    pasos:[`«ipconfig» en ${f.d} y en ${NOMBRE[f.original]}: los dos tienen la ${s(f.mal)}.`, `Cuando alguien contesta a esa IP, la respuesta llega a uno de los dos. Aquí le llega ${al(f.original)} y ${f.d} se queda esperando.`, `Si haces ping a esa IP desde ${f.d}, funciona, pero porque se contesta él mismo.`, 'En una red de verdad suele ir a ratos, y Windows avisa de que hay un conflicto.'],
    arreglo:`Ponerle a uno de los dos otra IP que esté libre.`};
  if (f.clase === 'apagado') return {
    corto:`El puerto ${boca(f)} de R1 estaba apagado.`, mal:'administratively down', bien:'up',
    pasos:[`Ningún equipo de ${z.nombre} llega a la puerta de enlace, pero entre ellos sí se ven. Si les pasa a todos, no es de un equipo.`, `«show ip interface brief» en R1: ${boca(f)} sale «administratively down». Eso es que alguien lo ha apagado o que nunca se encendió.`, 'El G0/2 también sale así, pero no se usa y es normal.'],
    arreglo:'Encenderlo:', codigo:`interface g${f.boca.n}\nno shutdown`};
  if (f.clase === 'iprouter') return {
    corto:`El puerto ${boca(f)} de R1 tenía la ${s(f.mal)} y todos buscaban la ${s(f.bien)}.`, mal:s(f.mal), bien:s(f.bien),
    pasos:[`Los equipos de ${z.nombre} tienen bien puesta la puerta de enlace, ${s(f.bien)}, pero no contesta nadie.`, `«show ip interface brief» en R1: ${boca(f)} está encendido, pero con la IP ${s(f.mal)}.`, 'R1 no tiene puerta de enlace: la puerta de enlace es él. Por eso el error está en su IP.'],
    arreglo:'Cambiar la IP del puerto:', codigo:`interface g${f.boca.n}\nip address ${s(f.bien)} ${s(maskOf(z.p))}`};
  return {
    corto:`El puerto ${f.puerto} de ${f.d}, donde está ${NOMBRE[f.de]}, estaba en la VLAN ${f.mal} y no en la ${f.bien}.`, mal:`${f.puerto} en la VLAN ${f.mal}`, bien:`${f.puerto} en la VLAN ${f.bien}`,
    pasos:[`«ipconfig» en ${NOMBRE[f.de]} está perfecto y, aun así, no llega a nadie. Entonces el problema no está en el equipo, sino en dónde está enchufado.`, `«show vlan brief» en ${f.d}: ${f.puerto} aparece en la VLAN ${f.mal}.`, `Dos equipos en VLAN distintas no se ven aunque estén en el mismo switch.`],
    arreglo:`Pasar el puerto a la VLAN ${f.bien}:`, codigo:`interface ${f.puerto.toLowerCase()}\nswitchport access vlan ${f.bien}`};
}
function pistas(red, f, q){
  const z = zonaDe(red,q.d);
  const l = [`Prueba en orden desde ${q.d}: primero un ping a otro equipo de su red, luego a la puerta de enlace (${toStr(z.gw)}) y luego a la otra red. Donde deje de contestar, ahí está el problema.`];
  if (f.clase === 'dns') l.push(`Desde ${q.d}, prueba el ping al servidor por IP y después por nombre. Compara lo que sale.`);
  else if (f.clase === 'apagado' || f.clase === 'iprouter') l.push(`Mira si les pasa a todos los equipos de ${f.zona.nombre} o solo a uno. Si les pasa a todos, busca en lo que comparten.`);
  else if (f.clase === 'vlan') l.push('Hay un equipo que no llega a ninguno y tiene los datos bien. Mira dónde está enchufado.');
  else if (f.clase === 'repetida') l.push('Apunta la IP de cada equipo. No solo hay que mirar si es de su red.');
  else l.push('Pasa «ipconfig» por los equipos y compara cada dato con la tabla de la red: IP, máscara y puerta de enlace.');
  return l;
}

/* ── Pantalla ── */
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const mmss = ms => { const s = Math.floor(ms/1000); return Math.floor(s/60) + ':' + String(s%60).padStart(2,'0'); };
const store = { get(k,d){ try { const v = localStorage.getItem(k); return v === null ? d : v; } catch(e){ return d; } }, set(k,v){ try { localStorage.setItem(k,v); } catch(e){} } };
let tam = store.get('averias-red','24'); if (!['24','sub'].includes(tam)) tam = '24';
let donde = store.get('averias-tipo','mix'); if (!['mix','equipos','red'].includes(donde)) donde = 'mix';
let solved = Number(store.get('averias-solved','0')) || 0;
let ex = null, sel = 'PC1', n = 0, fallos = 0, t0 = 0, running = false, seen = false, hecha = false, historia = [], hi = 0;

const DIBUJO = {
  PC:'<path d="M4 5h24v16H4zM12 27h8M16 21v6"/>', SW:'<path d="M3 10h26v12H3zM8 16h3M14 16h3M20 16h3"/>',
  R1:'<circle cx="16" cy="16" r="12"/><path d="M16 8v6M13 11l3-3 3 3M16 24v-6M13 21l3 3 3-3M8 16h5M24 16h-5"/>', SRV:'<path d="M8 3h16v26H8zM12 9h8M12 14h8M16 23h.01"/>',
};
const dibujo = d => `<svg viewBox="0 0 32 32" aria-hidden="true">${DIBUJO[d] || DIBUJO[d.slice(0,2)]}</svg>`;
const prompt = d => d === 'R1' || d.startsWith('SW') ? d + '#' : (d === 'SRV' ? 'SERVIDOR' : d) + '>';

function pintarOpciones(){
  $('#redes').innerHTML = [['24','Redes /24'],['sub','Con subredes']].map(([k,t]) => `<button class="pill sm" type="button" data-red="${k}" aria-pressed="${k===tam}">${t}</button>`).join('');
  $('#tipos').innerHTML = [['mix','Mezcla'],['equipos','En los equipos'],['red','En la red']].map(([k,t]) => `<button class="pill sm" type="button" data-tipo="${k}" aria-pressed="${k===donde}">${t}</button>`).join('');
}
function pintarMapa(){
  $('#aparatos').innerHTML = SITIOS.map(d => `<li class="ap-${d.toLowerCase()} ${d === 'R1' ? '' : zonaDe(ex.red,d) === ex.red.zonas[0] ? 'lan-1' : 'lan-2'}"><button type="button" data-ap="${d}" aria-pressed="${d === sel}"${(hecha || seen) && d === ex.f.d ? ' class="roto"' : ''}>${dibujo(d)}<b>${d === 'SRV' ? '<span aria-hidden="true">SRV</span><span class="oculto">Servidor</span>' : d}</b></button></li>`).join('');
}
function conexiones(d){
  if (d === 'R1') return ex.red.R1.bocas.map(b => `G${b.n} → ${b.sw}`).join(' · ');
  if (d.startsWith('SW')) return HOSTS.filter(h => ex.red[h].sw === d).map(h => `${ex.red[h].puerto} → ${h === 'SRV' ? 'Servidor' : h}`).join(' · ') + ' · Gi0/1 → R1';
  return `Conectado a ${ex.red[d].sw}, en ${ex.red[d].puerto}`;
}
function elegir(d){
  sel = d; pintarMapa();
  $('#equipo').textContent = d === 'SRV' ? 'Servidor' : d;
  $('#cables').textContent = conexiones(d);
  $('#prompt').textContent = prompt(d);
  const k = clave(d), otros = HOSTS.filter(h => h !== d).map(h => [`Ping ${al(h)}`, `ping ${toStr(ex.red[h].ip)}`]);
  const l = k === 'SW' ? [['show vlan brief','show vlan brief']] : k === 'R1' ? [['show ip interface brief','show ip interface brief'], ...otros]
    : [['ipconfig /all','ipconfig /all'], ['Ping a la puerta de enlace',`ping ${toStr(zonaDe(ex.red,d).gw)}`], ...otros, [`Ping a ${WEB}`,`ping ${WEB}`]];
  $('#rapidos').innerHTML = l.map(([t,c]) => `<button class="pill sm" type="button" data-cmd="${esc(c)}">${esc(t)}</button>`).join('');
}
function escribir(d, cmd, {sale, ancho}){
  const log = $('#log'), b = document.createElement('div');
  b.innerHTML = `<p><b>${esc(prompt(d))}</b> ${esc(cmd)}</p>${sale ? `<pre${ancho ? ' class="ancho-fijo"' : ''}>${esc(sale)}</pre>` : ''}`;
  log.append(b); log.scrollTop = log.scrollHeight;
}
function mandar(cmd){
  cmd = cmd.trim(); if (!cmd) return;
  if (/^(cls|clear)$/i.test(cmd)){ $('#log').innerHTML = ''; return; }
  const r = ejecutar(ex.red, sel, cmd, $('#log').clientWidth < 470);
  if (r.cuenta && running){ n++; $('#pruebas').textContent = n; }
  if (historia[historia.length-1] !== cmd) historia.push(cmd);
  hi = historia.length;
  escribir(sel, cmd, r);
}

function newEx(){
  ex = nuevaAveria(tam === 'sub', donde, ex?.f.clase);
  n = 0; fallos = 0; seen = false; hecha = false; running = true; t0 = Date.now(); historia = []; hi = 0;
  const q = ex.queja, [A,B] = ex.red.zonas;
  $('#big').textContent = q.web ? `${q.d} no abre ${WEB}` : `${q.d} no llega ${al(q.a)}`;
  $('#plan').innerHTML = '<thead><tr><th scope="col">Zona</th><th scope="col">Red</th><th scope="col">Puerta de enlace</th><th scope="col">VLAN</th></tr></thead><tbody>' +
    [[A,1],[B,2]].map(([z,i]) => `<tr><td data-l="Zona"><span><i class="dot lan-${i}"></i>${z.nombre}</span></td><td data-l="Red">${toStr(z.red)}/${z.p}</td><td data-l="Puerta de enlace">${toStr(z.gw)}</td><td data-l="VLAN">${z.vlan}</td></tr>`).join('') + '</tbody>';
  $('#plandns').innerHTML = `El servidor es ${toStr(ex.red.dns)}. Hace de DNS para todos y tiene la web <b>${WEB}</b>.`;
  $('#log').innerHTML = '<p class="saludo">Elige un aparato en el dibujo y prueba comandos. Con ? salen los que hay.</p>';
  $('#donde').value = ''; $('#que').value = '';
  for (const s of ['#donde','#que']){ $(s).classList.remove('ok','bad'); $(s).removeAttribute('aria-invalid'); }
  $('#fb').className = 'fb'; $('#fb').innerHTML = '';
  $('#sol').hidden = true; $('#show').textContent = 'Ver solución';
  $('#time').textContent = '0:00'; $('#pruebas').textContent = '0';
  elegir(q.d);
}
function repetirPrueba(){
  const q = ex.queja, cmd = q.web ? `ping ${WEB}` : `ping ${toStr(ex.red[q.a].ip)}`;
  escribir(q.d, cmd, ejecutar(ex.red, q.d, cmd));
}
function check(){
  const d = $('#donde').value, q = $('#que').value, f = ex.f, fb = $('#fb');
  const bd = f.vale.includes(d), bq = q === f.tipo;
  for (const [s,b] of [['#donde',bd],['#que',bq]]){ $(s).classList.toggle('ok',b); $(s).classList.toggle('bad',!b); $(s).setAttribute('aria-invalid',String(!b)); }
  if (bd && bq){
    const e = explicar(ex.red,f), tiempo = mmss(Date.now()-t0), primera = !hecha;
    running = false; fb.className = 'fb good';
    if (primera){
      if (!seen){ solved++; store.set('averias-solved',String(solved)); $('#solved').textContent = solved; }
      hecha = true; ex.sol = e; reparar(ex.red,f); elegir(sel);
      $('#log').insertAdjacentHTML('beforeend','<p class="saludo">Avería arreglada. Probamos otra vez:</p>'); repetirPrueba();
      ex.dicho = seen ? 'Eso es, aunque esta vez habías mirado la solución.' : `¡Encontrada! En ${tiempo} y con ${n} ${n === 1 ? 'comando' : 'comandos'}.`;
    }
    fb.innerHTML = `<p>${ex.dicho}</p><p class="raw">${esc(ex.sol.corto)} Ya está arreglado: mira el último ping de la terminal.</p>`;
    return;
  }
  fb.className = 'fb warn';
  if (!d || !q){ fb.innerHTML = '<p>Elige dónde está la avería y qué le pasa.</p>'; return; }
  const l = pistas(ex.red,f,ex.queja); let t, h = [];
  if (bd){ t = 'El sitio es ese, pero no es lo que le pasa.'; h = f.clase === 'iprouter' && q === 'enlace' ? ['R1 no tiene puerta de enlace: la puerta de enlace es él. ¿Qué dato suyo está mal, entonces?'] : [f.d === 'R1' ? 'Mira cada columna de «show ip interface brief».' : clave(f.d) === 'SW' ? 'Mira «show vlan brief».' : 'Compara cada línea de «ipconfig /all» con la tabla de la red.']; }
  else if (bq){ t = 'La avería es de ese tipo, pero está en otro sitio.'; h = l.slice(1); }
  else { t = 'No es eso.'; h = l.slice(0, 1 + (fallos > 0)); }
  fallos++;
  fb.innerHTML = `<p>${t}</p><ul>${h.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
}
function showSol(){
  const sol = $('#sol');
  if (!sol.hidden){ sol.hidden = true; $('#show').textContent = 'Ver solución'; return; }
  if (!hecha) seen = true;
  running = false;
  const f = ex.f, e = ex.sol || explicar(ex.red,f);
  $('#soltable').innerHTML = `<tbody><tr><th scope="row">Dónde</th><td>${f.clase === 'repetida' ? `${f.d} y ${NOMBRE[f.original]}` : f.d === 'SRV' ? 'Servidor' : f.d}</td></tr><tr><th scope="row">Qué pasa</th><td>${esc(FALLOS[f.tipo])}</td></tr><tr><th scope="row">Tenía</th><td>${esc(e.mal)}</td></tr><tr><th scope="row">Tendría que ser</th><td>${esc(e.bien)}</td></tr></tbody>`;
  $('#steps').innerHTML = e.pasos.map(x => `<li>${esc(x)}</li>`).join('');
  $('#arreglo').innerHTML = `<p><b>Cómo se arregla.</b> ${esc(e.arreglo)}</p>${e.codigo ? `<pre>${esc(e.codigo)}</pre>` : ''}`;
  pintarMapa();
  sol.hidden = false; $('#show').textContent = 'Ocultar solución';
}

$('#donde').innerHTML = '<option value="">Elige</option>' + SITIOS.map(d => `<option value="${d}">${d === 'SRV' ? 'Servidor' : d}</option>`).join('');
$('#que').innerHTML = '<option value="">Elige</option>' + Object.entries(FALLOS).map(([k,t]) => `<option value="${k}">${t}</option>`).join('');
$('#redes').addEventListener('click', e => { const b = e.target.closest('[data-red]'); if (!b) return; tam = b.dataset.red; store.set('averias-red',tam); pintarOpciones(); $(`[data-red="${tam}"]`).focus(); newEx(); });
$('#tipos').addEventListener('click', e => { const b = e.target.closest('[data-tipo]'); if (!b) return; donde = b.dataset.tipo; store.set('averias-tipo',donde); pintarOpciones(); $(`[data-tipo="${donde}"]`).focus(); newEx(); });
$('#aparatos').addEventListener('click', e => { const b = e.target.closest('[data-ap]'); if (!b) return; elegir(b.dataset.ap); $(`[data-ap="${sel}"]`).focus(); });
$('#rapidos').addEventListener('click', e => { const b = e.target.closest('[data-cmd]'); if (b) mandar(b.dataset.cmd); });
$('#orden').addEventListener('submit', e => { e.preventDefault(); mandar($('#cmd').value); $('#cmd').value = ''; });
$('#cmd').addEventListener('keydown', e => {
  if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
  e.preventDefault(); hi = Math.max(0, Math.min(historia.length, hi + (e.key === 'ArrowUp' ? -1 : 1))); $('#cmd').value = historia[hi] || '';
});
for (const s of ['#donde','#que']) $(s).addEventListener('change', () => { $(s).classList.remove('ok','bad'); $(s).removeAttribute('aria-invalid'); });
$('#check').addEventListener('click', check);
$('#show').addEventListener('click', showSol);
$('#new').addEventListener('click', newEx);
setInterval(() => { if (running) $('#time').textContent = mmss(Date.now()-t0); }, 1000);

$('#solved').textContent = solved;
pintarOpciones(); newEx();
