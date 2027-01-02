const CLEAR = [[-6,50,5],[-12,4,5],[-20,2,5],[-28,5,5],[-35,12,5],[-38,20,5]];
KWS = /^(compañero|nodo|lora|atak|cobertura|uno|dos|bloodhound|origen|destino|ok|línea|rumbo|distancia|tiempo|mueve|breadcrumb|ojo|hora|antigua|emergencia|112|guárdalo)$/;
const T = { asi: at('Así'), si: at('Si'), sigue: at('sigue'), aun: at('aunque'), uno: at('Uno'), blood: at('Bloodhound'), dos: at('Dos'), ori: at('origen'), des: at('destino'), ico: at('icono'), ok: at('OK'), ya: at('Ya'), rum: at('rumbo'), dis: at('distancia'), tie: at('tiempo'), mue: at('mueve'), act: at('activas'), bre: at('Breadcrumb'), dib: at('dibujando'), ojo: at('Ojo'), hora: at('hora'), ant: at('antigua'), eme: at('crees'), c112: at('112'), fin: at('Guárdalo') };
const MP = new THREE.CatmullRomCurve3([[-12,4],[-20,2],[-28,5],[-35,12],[-38,20]].map(([x, z]) => new THREE.Vector3(x, 0, z)));
const me = makePerson(-6, 50, 3.3), mate = makePerson(-12, 4, 1); const C_G = new THREE.Color(GREEN), C_C = new THREE.Color(0x3fd0ff), C_A = new THREE.Color(AMBER);
const uMate = t => t < T.mue ? 0 : ease(prog(t, T.mue, T.mue + 2.2)) * .35 + prog(t, T.bre + .5, T.ojo + .4) * .65;
const crumb = []; for (let i = 0; i <= 46; i++) { const q0 = MP.getPointAt(i / 46); crumb.push(q0); }
const crumbs = crumb.map(c => { const m = new THREE.Mesh(new THREE.SphereGeometry(.55, 8, 6), new THREE.MeshBasicMaterial({ color: 0x3fd0ff, fog: false })); m.position.set(c.x, height(c.x, c.z) + .5, c.z); scene.add(m); return m; });
KEYS = [ [0, V(-10, 78, 110), V(-10, 15, 20)], [T.si, V(-8, 86, 116), V(-10, 14, 20)], [T.uno - .2, V(-4, 88, 118), V(-8, 14, 20)], [T.uno + .7, V(12, 92, 116), V(8, 2, 20)], [T.ya, V(14, 90, 114), V(8, 2, 20)],
  [T.ya + .9, V(-18, 84, 114), V(-16, 13, 22)], [T.act, V(-26, 80, 108), V(-18, 10, 22)], [T.ojo, V(-36, 58, 84), V(-22, 4, 16)], [T.eme, V(-32, 62, 88), V(-22, 4, 18)], [END + 3, V(-28, 66, 92), V(-20, 4, 20)] ];
const MPU = 22; let A0, B0; const bh = () => { const dx = B0.x - A0.x, dz = B0.z - A0.z; let b = Math.atan2(dx, -dz) * 180 / Math.PI; if (b < 0) b += 360; const km = Math.hypot(dx, dz) * MPU / 1000; return { b: Math.round(b) + '°', km: km.toFixed(2).replace('.', ',') + ' km', e: Math.round(km / 4 * 60) + ' min' }; };
function line(t, t0) { const k = ease(prog(t, t0, t0 + .8)); if (k <= 0) return; const [x0, y0] = project(A0.clone().add(V(0, 1.5, 0))), [x1, y1] = project(B0.clone().add(V(0, 1.5, 0)));
  o.save(); o.strokeStyle = G; o.lineWidth = 8; o.setLineDash([28, 16]); o.lineDashOffset = -t * 60; o.shadowColor = 'rgba(57,255,122,.8)'; o.shadowBlur = 16; o.beginPath(); o.moveTo(x0, y0); o.lineTo(x0 + (x1 - x0) * k, y0 + (y1 - y0) * k); o.stroke(); o.restore(); }
function stats(t) { const r = bh(); [['RUMBO', r.b, T.rum], ['DISTANCIA', r.km, T.dis], ['TIEMPO', r.e, T.tie]].forEach(([l, v, t0], i) => { const k = prog(t, t0, t0 + .3); if (k <= 0) return; const s = easeOutBack(k);
  o.save(); o.translate(200 + i * 340, 1190); o.scale(s, s); rr(-158, -72, 316, 144, 30); o.fillStyle = 'rgba(4,10,12,.9)'; o.fill(); o.strokeStyle = G; o.lineWidth = 3; o.stroke(); o.textAlign = 'center'; o.textBaseline = 'alphabetic'; o.fillStyle = '#8fa69a'; o.font = '700 30px "Fira Sans"'; o.fillText(l, 0, -24); o.fillStyle = WH; o.font = '800 58px "Fira Sans"'; o.fillText(v, 0, 42); o.restore(); }); }
function ui(PX, PY, t) {
  if (t < T.dos) { header(PX, PY, 'Herramientas'); row(PX, PY + 180, 'Abre', 'Bloodhound', t > T.blood, G); row(PX, PY + 284, '', 'Elevation Tools', false, '#8fa69a'); row(PX, PY + 388, '', 'Track History', false, '#8fa69a'); tap(PX + 220, PY + 222, t, T.blood); return; }
  header(PX, PY, 'Bloodhound'); const a = t > T.ori, b = t > T.ico; row(PX, PY + 190, 'DESDE', 'Mi posición', a, CY); row(PX, PY + 300, 'HASTA', b ? 'LOBO-2' : 'Toca un icono…', b, G); tap(PX + 220, PY + 342, t, T.ico);
  rr(PX + 40, PY + 470, PW - 80, 84, 42); o.fillStyle = b ? G : '#26332d'; o.fill(); o.fillStyle = b ? '#031008' : '#5f7569'; o.font = '800 36px "Fira Sans"'; o.textAlign = 'center'; o.fillText('OK', PX + PW / 2, PY + 525); o.textAlign = 'left'; tap(PX + PW / 2, PY + 512, t, T.ok); }
function lastSeen(t) { const k = prog(t, T.hora - .4, T.hora); if (k <= 0) return; const old = t > T.ant - .2; const s = easeOutBack(k); o.save(); o.translate(W / 2, 1130); o.scale(s, s); rr(-400, -120, 800, 240, 40); o.fillStyle = 'rgba(4,10,12,.92)'; o.fill(); o.strokeStyle = old ? RD : G; o.lineWidth = 4; o.stroke();
  o.textAlign = 'left'; o.textBaseline = 'alphabetic'; o.fillStyle = WH; o.font = '800 48px "Fira Sans"'; o.fillText('LOBO-2', -350, -42); o.fillStyle = '#8fa69a'; o.font = '600 34px "Fira Sans"'; o.fillText('Última posición', -350, 14); o.fillStyle = old ? RD : G; o.font = '800 58px "Fira Sans"'; o.fillText(old ? 'hace 47 min' : 'hace 1 min', -350, 84); o.restore(); }
window.renderFrame = t => {
  const CV = window.COVER; if (CV) t = T.tie + .6; setCamera(CV ? T.si - .5 : t);
  const pm = MP.getPointAt(Math.min(1, uMate(t))), pn = MP.getPointAt(Math.min(1, uMate(t) + .02)); mate.position.set(pm.x, height(pm.x, pm.z), pm.z); if (uMate(t) < .98) mate.rotation.y = Math.atan2(pn.x - pm.x, pn.z - pm.z);
  A0 = me.position; B0 = mate.position; const old = t > T.ant - .2;
  setMarker(markers[0], me.position, 1, t, C_C); setMarker(markers[1], mate.position, 1 + (t < T.asi ? .25 * Math.sin(t * 9) : 0), t, old ? C_A : C_G, 1);
  const u = uMate(t); crumbs.forEach((m, i) => m.visible = t > T.bre + .5 && i / 46 <= u - .01 && i / 46 >= .35);
  tLight.material.color.set(0x331010); tGlow.visible = false; base(t);
  if (CV) { line(99, 0); return cover('TU COMPAÑERO', 'NO CONTESTA', 'ASÍ LLEGAS HASTA ÉL', 'ATAK · SIN COBERTURA'); }
  const ph = win(t, T.uno + .1, T.ya + .1);
  if (t < T.uno || t > T.ya) { pill('LOBO-2', mate.position.clone().add(V(0, 17, 0)), .1, t, old ? AM : G, -50); pill('TÚ', me.position.clone().add(V(0, 17, 0)), .3, t, CY, -50); }
  if (t < T.si) line(t, T.asi); if (t > T.ok + .2 && t < T.eme) line(t, T.ok + .2);
  if (t < T.si) { hudC('TU COMPAÑERO NO CONTESTA', 300, -.3, t, 54, RD); if (t > T.asi) hudC('ASÍ LLEGAS HASTA ÉL', 420, T.asi, t, 52, G); }
  if (win(t, T.si, T.uno)) { hudC('CON UN NODO LoRa', 300, T.si, t, 58, G); if (t > T.aun) hudC('0 COBERTURA', 420, T.aun, t, 50, AM); else if (t > T.sigue) hudC('SIGUE EN TU MAPA', 420, T.sigue, t, 50, WH); hudC('NODOS CON ATAK · 80 € · ENLACE EN PERFIL', 1560, T.si + .5, t, 34, WH); }
  if (win(t, T.uno, T.dos)) hudC('1 · BLOODHOUND', 300, T.uno, t, 60, CY); if (win(t, T.dos, T.ya)) hudC('2 · DE TI A SU ICONO', 300, T.dos, t, 56, CY);
  phoneFrame(t, T.uno + .1, T.ya + .1, ui);
  if (win(t, T.ya, T.act - .1)) { hudC(t > T.mue ? 'LA LÍNEA LE SIGUE' : 'LÍNEA DIRECTA HASTA ÉL', 300, t > T.mue ? T.mue : T.ya, t, 56, G); stats(t); }
  if (win(t, T.act - .1, T.ojo)) { hudC('EXTRA · BREADCRUMB', 300, T.act, t, 56, CY); if (t > T.dib) hudC('DIBUJA POR DÓNDE PASA', 420, T.dib, t, 46, WH); }
  if (win(t, T.ojo, T.eme)) { hudC('OJO: MIRA LA HORA', 300, T.ojo, t, 58, AM); if (t > T.ant) hudC('PUEDE QUE YA NO ESTÉ AHÍ', 420, T.ant, t, 46, RD); lastSeen(t); }
  if (win(t, T.eme, T.fin)) { hudC('¿EMERGENCIA?', 300, T.eme, t, 66, RD); if (t > T.c112 - .5) hudC('AVISA AL 112', 440, T.c112 - .5, t, 78, WH); }
  endCard(t, T.fin, 'ENCUENTRA', 'A TU COMPAÑERO', ['GUÁRDALO PARA', 'TU PRÓXIMA SALIDA']);
  if (t < T.fin) subtitles(t); brand(); return out.toDataURL('image/jpeg', .92);
};
