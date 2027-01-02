const CLEAR = [[-26,44,5],[-18,34,5],[-22,24,5],[-10,16,5],[4,18,5],[14,8,5],[8,-4,5],[-2,2,6]];
KWS = /^(atak|tres|uno|dos|unidades|display|preferences|metros|kilómetros|brújula|norte|rastro|track|history|pista|gpx|cobertura|guárdalo|sígueme)$/;
const T = { toca: at('Toca'), uno: at('Uno'), aj: at('ajustes'), disp: at('Display'), form: at('formato'), met: at('metros'), km: at('kilómetros'), dos: at('Dos'), un: at('Un'), gira: at('gira'), otro: at('Otro'), norte: at('norte'), tres: at('Tres', 1), hist: at('Track'), pista: at('pista'), atak: at('ATAK', 1), dib: at('dibuja'), exp: at('exportas'), las: at('Las', 1), cob: at('cobertura'), aun: at('Aún'), fin: at('Guárdalo') };
const TR = [[-26,44],[-18,34],[-22,24],[-10,16],[4,18],[14,8],[8,-4],[-2,2]];
const track = ground(TR, 0x3fd0ff, .6, .7); const me = makePerson(-26, 44, 2.4); const C_C = new THREE.Color(0x3fd0ff);
const uMe = t => ease(prog(t, T.atak - .2, T.las)) ; const C = V(-4, 6, 18);
const orb = (a, r, h) => V(C.x + Math.sin(a) * r, h, C.z + Math.cos(a) * r);
KEYS = [ [0, orb(-.25, 104, 84), C], [T.uno, orb(-.05, 98, 84), C], [T.dos, orb(.05, 98, 86), C], [T.dos + 1, orb(0, 70, 112), V(-4, 4, 20)], [T.tres, orb(0, 70, 112), V(-4, 4, 20)], [T.tres + 1, orb(.12, 92, 88), V(6, 4, 18)], [T.pista - .2, orb(.12, 92, 88), V(6, 4, 18)], [T.atak + .3, orb(0, 92, 82), V(-9, 4, 20)], [T.las, orb(-.3, 84, 76), V(-4, 8, 18)], [END + 3, orb(-.5, 92, 76), V(-4, 6, 18)] ];
// giro del mapa (brújula): 0 = norte arriba
const rot = t => .95 * ease(prog(t, T.un + .25, T.gira + .9)) * (1 - ease(prog(t, T.otro + .5, T.norte + .7)));
function compass(x, y, r, a, k = 1) { o.save(); o.translate(x, y); o.scale(k, k); o.beginPath(); o.arc(0, 0, r, 0, 6.3); o.fillStyle = 'rgba(4,10,12,.92)'; o.fill(); o.lineWidth = r * .05; o.strokeStyle = G; o.stroke(); o.rotate(a);
  for (let i = 0; i < 24; i++) { o.save(); o.rotate(i * Math.PI / 12); o.fillStyle = i % 6 ? '#5f7569' : WH; o.fillRect(-2, -r * .9, 4, i % 6 ? r * .08 : r * .14); o.restore(); }
  o.fillStyle = RD; o.beginPath(); o.moveTo(0, -r * .62); o.lineTo(r * .16, 0); o.lineTo(-r * .16, 0); o.fill(); o.fillStyle = WH; o.beginPath(); o.moveTo(0, r * .62); o.lineTo(r * .16, 0); o.lineTo(-r * .16, 0); o.fill();
  o.font = `800 ${r * .26}px "Fira Sans"`; o.textAlign = 'center'; o.textBaseline = 'middle'; o.fillStyle = RD; o.save(); o.translate(0, -r * .74); o.fillText('N', 0, 0); o.restore(); o.restore(); o.textAlign = 'left'; o.textBaseline = 'alphabetic'; }
function ui(PX, PY, t) {
  if (t < T.disp + .35) { header(PX, PY, 'Ajustes'); row(PX, PY + 180, 'Entra en', 'Display Preferences', t > T.disp, AM); row(PX, PY + 284, '', 'Network Preferences', false, '#8fa69a'); row(PX, PY + 388, '', 'Tool Preferences', false, '#8fa69a'); tap(PX + 220, PY + 222, t, T.disp); return; }
  header(PX, PY, 'Display Preferences'); const on = t > T.met; o.fillStyle = '#8fa69a'; o.font = '600 24px "Fira Sans"'; o.fillText('Unit Display Format', PX + 30, PY + 204);
  row(PX, PY + 236, 'Distancia', on ? 'Metros y km' : 'Pies y millas', on, on ? G : RD); tap(PX + 220, PY + 278, t, T.form); tap(PX + 220, PY + 278, t, T.met - .1); }
function ui2(PX, PY, t) { header(PX, PY, 'Track History'); const on = t > T.pista; row(PX, PY + 180, 'Pista', on ? 'Mi salida' : 'Sin pista activa', on, on ? CY : '#5f7569');
  rr(PX + 40, PY + 310, PW - 80, 84, 42); o.fillStyle = on ? '#26332d' : G; o.fill(); o.fillStyle = on ? G : '#031008'; o.font = '800 34px "Fira Sans"'; o.textAlign = 'center'; o.fillText(on ? 'GRABANDO' : '+ Add Track', PX + PW / 2, PY + 364); o.textAlign = 'left'; tap(PX + PW / 2, PY + 352, t, T.pista); }
function big(t) { const k = prog(t, T.disp + .6, T.disp + .9) * (1 - prog(t, T.dos - .3, T.dos)); if (k <= 0) return; const on = t > T.met; o.save(); o.globalAlpha = k; o.textAlign = 'center'; rr(70, 760, 450, 260, 44); o.fillStyle = 'rgba(4,10,12,.9)'; o.fill(); o.lineWidth = 4; o.strokeStyle = on ? G : RD; o.stroke(); o.fillStyle = '#8fa69a'; o.font = '700 34px "Fira Sans"'; o.fillText('AL COCHE', 295, 830); o.fillStyle = on ? G : RD; o.font = '800 96px "Fira Sans"'; o.fillText(on ? '2,4 km' : '1,49 mi', 295, 945); o.restore(); }
const LIST = ['UNIDADES', 'BRÚJULA', 'RASTRO'];
function list(t, t0, y, done) { LIST.forEach((s, i) => { const k = prog(t, t0 + i * .22, t0 + i * .22 + .3); if (k <= 0) return; const e = easeOutBack(k); o.save(); o.translate(W / 2, y + i * 170); o.scale(e, e); rr(-360, -66, 720, 132, 36); o.fillStyle = 'rgba(4,10,12,.92)'; o.fill(); o.lineWidth = 4; o.strokeStyle = G; o.stroke(); o.textAlign = 'left'; o.textBaseline = 'middle'; o.font = '800 72px "Fira Sans"'; o.fillStyle = G; o.fillText(done ? '✓' : String(i + 1), -310, 4); o.fillStyle = WH; o.font = '800 64px "Fira Sans"'; o.fillText(s, -210, 4); o.restore(); }); o.textAlign = 'left'; o.textBaseline = 'alphabetic'; }
window.renderFrame = t => {
  const CV = window.COVER; if (CV) t = T.las + .1; setCamera(t);
  const a = CV ? 0 : rot(t); if (a) { const d = camera.position.clone().sub(C); d.applyAxisAngle(V(0, 1, 0), a); camera.position.copy(C).add(d); const l = lookCur.clone().sub(C).applyAxisAngle(V(0, 1, 0), a).add(C); camera.lookAt(l); camera.updateMatrixWorld(); }
  const u = uMe(t), p = track.curve.getPointAt(Math.min(1, u)), q = track.curve.getPointAt(Math.min(1, u + .01)); me.position.set(p.x, height(p.x, p.z), p.z); if (u > 0 && u < .98) me.rotation.y = Math.atan2(q.x - p.x, q.z - p.z);
  track.setK(u); setMarker(markers[0], me.position, 1, t, C_C); tGlow.visible = false; base(t);
  if (CV) return cover('¿ACABAS DE', 'INSTALAR ATAK?', 'TOCA ESTO ANTES DE SALIR', '3 AJUSTES · SIN COBERTURA');
  if (t < T.uno) { hudC('¿ACABAS DE INSTALAR ATAK?', 300, -.3, t, 54, G); hudC('3 AJUSTES ANTES DE SALIR', 420, T.toca - .1, t, 50, WH); list(t, T.toca + .2, 640); }
  if (win(t, T.uno, T.dos)) { hudC('1 · UNIDADES', 300, T.uno, t, 62, CY); big(t); }
  phoneFrame(t, T.aj - .2, T.dos, ui);
  if (win(t, T.dos, T.tres)) { hudC('2 · LA BRÚJULA', 300, T.dos, t, 62, CY); if (win(t, T.un, T.otro)) hudC('EL MAPA GIRA CONTIGO', 420, T.gira - .1, t, 50, G); if (t > T.otro) hudC('NORTE ARRIBA', 420, T.norte, t, 50, G); const k = easeOutBack(prog(t, T.dos + .2, T.dos + .6)); compass(W / 2, 1130, 130, a, Math.max(.001, k)); tap(W / 2, 1130, t, T.un + .15); tap(W / 2, 1130, t, T.otro + .35); }
  if (win(t, T.tres, T.las)) { hudC('3 · TU RASTRO', 300, T.tres, t, 62, CY); if (t > T.exp) hudC('AL VOLVER: EXPORTA EN GPX', 420, T.exp, t, 46, G); else if (t > T.dib) hudC('DIBUJA POR DÓNDE PASAS', 420, T.dib, t, 46, WH); }
  phoneFrame(t, T.tres + .3, T.atak, ui2);
  if (win(t, T.las, T.aun)) { hudC('LAS 3 SIN COBERTURA', 300, T.las, t, 60, AM); list(t, T.las + .1, 600, true); }
  if (win(t, T.aun, T.fin)) { hudC('¿AÚN NO LO TIENES?', 300, T.aun, t, 60, G); hudC('PARTE 1 EN MI PERFIL', 430, at('perfil'), t, 54, WH); }
  endCard(t, T.fin, 'GUÁRDALO', 'Y SÍGUEME', ['ATAK PARA EL MONTE,', 'PASO A PASO']);
  if (t < T.fin) subtitles(t); brand(); return out.toDataURL('image/jpeg', .92);
};
