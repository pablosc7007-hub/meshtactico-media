const CLEAR = [[12,-14,6],[9,42,5],[3,42,4],[-3,42,4],[-9,42,4],[-15,42,4],[-21,42,4],[-27,40.5,4],[-33,34.5,4],[-34.5,28.5,4],[-31.5,22.5,4],[-25.5,16.5,4],[-19.5,12,4],[-13.5,7.5,4],[-7.5,1.5,4],[-1.5,-3,4],[4.5,-7.5,4],[9.2,33,3.5],[9.5,24,3.5],[10,14,3.5],[11,4,3.5]];
// HEIGHT
// cima con cara sur muy empinada y una loma suave que baja hacia la izquierda
function height(x, z) {
  const b = fbm(x * .025 + 3, z * .025 + 9) * 6, dx = x - 12, dz = z + 14;
  const cone = 31 * Math.exp(-(dx * dx + dz * dz) / (2 * 13 * 13)), u = dx * -.78 + dz * .626, w = dx * .626 + dz * .78;
  const sp = u > -20 ? 31 * Math.max(0, 1 - Math.abs(u) / 88) * Math.exp(-w * w / (2 * 8.5 * 8.5)) : 0;
  return b + Math.log(Math.exp(cone / 2) + Math.exp(sp / 2)) * 2 - 1.386 + Math.max(0, Math.hypot(x, z * 1.1) - 72) * .55 + 7 * Math.exp(-((x - 52) ** 2 + (z - 10) ** 2) / 200);
}
// /HEIGHT
KWS = /^(atak|cuestas|colores|amarillo|suave|oscuro|empinado|dos|uno|elevation|tools|heatmap|terrain|slope|colorea|recta|negro|rodeas|gratis|cobertura|ojo|hielo|piedra|guárdalo)$/;
const SLG = ['#ffcc14', '#ff6b0a', '#e60d0f', '#bf0d99', '#1f14bf', '#030308'];
const T = { am: at('Amarillo'), osc: at('oscuro'), act: at('Se'), uno: at('Uno'), tools: at('Elevation'), dos: at('Dos', 1), ter: at('Terrain'), col: at('mapa'), ahora: at('Ahora'), recta: at('recta'), negro: at('negro'), rod: at('rodeas'), pero: at('pero'), solo: at('Solo'), gratis: at('gratis'), cob: at('cobertura'), ojo: at('Ojo'), fin: at('Guárdalo') };
const START = [9, 42], TOP = [12, -14];
const direct = ground(Array.from({ length: 30 }, (_, i) => [START[0] + (TOP[0] - START[0]) * i / 29, START[1] + (TOP[1] - START[1]) * i / 29]), 0xff3b3b);
const RT = [[9,42],[3,42],[-3,42],[-9,42],[-15,42],[-21,42],[-27,40.5],[-33,34.5],[-34.5,28.5],[-31.5,22.5],[-25.5,16.5],[-19.5,12],[-13.5,7.5],[-7.5,1.5],[-1.5,-3],[4.5,-7.5],[12,-14]];
const detour = ground(RT, 0x0fb845, .55);
const me = makePerson(START[0], START[1], 3.1); const flag = new THREE.Vector3(TOP[0], height(...TOP), TOP[1]); makePerson(TOP[0], TOP[1], 0).visible = false;
KEYS = [
  [0, V(2, 92, 112), V(2, 8, 8)], [T.act, V(-4, 84, 106), V(2, 8, 8)], [T.uno, V(18, 88, 108), V(18, 4, 10)], [T.ahora, V(22, 84, 104), V(18, 4, 10)],
  [T.ahora + 1.2, V(-4, 74, 100), V(-7, 10, 10)], [T.solo, V(-26, 62, 92), V(-8, 10, 6)], [T.ojo, V(-34, 70, 92), V(-4, 8, 2)], [T.fin, V(-20, 50, 66), V(6, 16, -8)], [END + 3, V(-10, 48, 62), V(8, 16, -10)] ];
function legend(t, t0, y) { const k = ease(prog(t, t0, t0 + .4)); if (k <= 0) return; o.save(); o.globalAlpha = k; rr(110, y, W - 220, 150, 40); o.fillStyle = 'rgba(4,10,12,.88)'; o.fill();
  const g = o.createLinearGradient(160, 0, W - 160, 0); SLG.forEach((c, i) => g.addColorStop(i / 5, c)); rr(160, y + 26, W - 320, 46, 14); o.fillStyle = g; o.fill(); o.strokeStyle = 'rgba(242,245,243,.5)'; o.lineWidth = 2; o.stroke();
  o.font = '800 36px "Fira Sans"'; o.fillStyle = WH; o.textBaseline = 'alphabetic'; o.textAlign = 'left'; o.fillText('SUAVE', 162, y + 122); o.textAlign = 'right'; o.fillText('MUY EMPINADO', W - 162, y + 122);
  const m = ease(prog(t, T.osc - .5, T.osc + 1.1)); const mx = 180 + m * (W - 360); o.fillStyle = WH; o.beginPath(); o.moveTo(mx - 18, y + 4); o.lineTo(mx + 18, y + 4); o.lineTo(mx, y + 32); o.fill(); o.restore(); o.textAlign = 'left'; }
function ui(PX, PY, t) {
  if (t < T.dos - .25) { header(PX, PY, 'Herramientas'); const on = t > T.tools;
    row(PX, PY + 180, 'Abre', 'Elevation Tools', on, AM); row(PX, PY + 284, '', 'Track History', false, CY); row(PX, PY + 388, '', 'Bloodhound', false, '#8fa69a'); tap(PX + 220, PY + 222, t, T.tools); return; }
  header(PX, PY, 'Elevation Tools'); ['HEATMAP', 'VIEWSHED', 'CONTOUR'].forEach((s, i) => { o.font = '800 22px "Fira Sans"'; o.fillStyle = i ? '#5f7569' : WH; o.textAlign = 'center'; o.fillText(s, PX + 78 + i * 142, PY + 196); if (!i) { o.fillStyle = CY; o.fillRect(PX + 14, PY + 212, 128, 5); } }); o.textAlign = 'left';
  const sel = t > T.ter + .25, open = t > T.ter - .55 && !sel; rr(PX + 28, PY + 250, 36, 36, 8); o.fillStyle = CY; o.fill(); o.fillStyle = '#031008'; o.font = '800 28px "Fira Sans"'; o.fillText('✓', PX + 34, PY + 278);
  o.fillStyle = WH; o.font = '700 26px "Fira Sans"'; o.fillText('Show', PX + 76, PY + 277); rr(PX + 160, PY + 240, 252, 58, 10); o.fillStyle = sel ? 'rgba(57,255,122,.2)' : '#1b2622'; o.fill(); o.strokeStyle = sel ? G : '#5f7569'; o.lineWidth = 3; o.stroke(); o.fillStyle = WH; o.fillText(sel ? 'Terrain Slope' : 'Heatmap', PX + 178, PY + 278); o.fillText('▾', PX + 382, PY + 278);
  tap(PX + 300, PY + 268, t, T.ter - .75);
  o.fillStyle = '#8fa69a'; o.font = '600 22px "Fira Sans"'; o.fillText('Intensity', PX + 30, PY + 370); o.fillStyle = '#26332d'; o.fillRect(PX + 150, PY + 360, 250, 7); o.fillStyle = CY; o.fillRect(PX + 150, PY + 360, 165, 7); o.beginPath(); o.arc(PX + 315, PY + 363, 15, 0, 6.3); o.fill();
  if (sel) { const g = o.createLinearGradient(PX + 40, 0, PX + PW - 40, 0); SLG.forEach((c, i) => g.addColorStop(i / 5, c)); rr(PX + 40, PY + 470, PW - 80, 50, 12); o.fillStyle = g; o.fill(); o.fillStyle = WH; o.font = '700 24px "Fira Sans"'; o.fillText('Suave', PX + 42, PY + 560); o.textAlign = 'right'; o.fillText('Empinado', PX + PW - 42, PY + 560); o.textAlign = 'left'; }
  if (open) { rr(PX + 160, PY + 304, 252, 130, 10); o.fillStyle = '#26332d'; o.fill(); o.fillStyle = WH; o.font = '700 26px "Fira Sans"'; o.fillText('Heatmap', PX + 178, PY + 346); o.fillStyle = G; o.fillText('Terrain Slope', PX + 178, PY + 408); }
  tap(PX + 280, PY + 400, t, T.ter + .05);
}
const C_G = new THREE.Color(GREEN);
window.renderFrame = t => {
  if (window.COVER) t = 3.2; setCamera(t); const U = terrainMat.uniforms;
  const a = t < T.act ? 1 : t < T.ter ? 1 - ease(prog(t, T.act + .1, T.act + .9)) : 1;
  U.uSlA.value = a * (1 - .55 * prog(t, T.ojo, T.ojo + .8)); U.uSlR.value = t < T.ter ? 24 + ease(prog(t, .1, 2.3)) * 175 : 2 + ease(prog(t, T.ter + .45, T.ahora - .2)) * 190;
  if (window.COVER) { U.uSlR.value = 200; }
  direct.setK(ease(prog(t, T.recta - .3, T.negro))); detour.setK(ease(prog(t, T.rod, T.pero + .6)));
  if (t > T.ojo - .2) { direct.visible = false; } if (window.COVER) { direct.visible = false; detour.setK(0); }
  const kw = ease(prog(t, T.pero + .2, END)); if (t > T.pero) { const pp = detour.curve.getPointAt(kw * .9), pn = detour.curve.getPointAt(kw * .9 + .02); me.position.set(pp.x, height(pp.x, pp.z), pp.z); me.rotation.y = Math.atan2(pn.x - pp.x, pn.z - pp.z); }
  setMarker(markers[0], me.position, t > T.ahora || t < T.act || window.COVER ? 1 : 0, t, C_G); setMarker(markers[1], flag, 0, t, C_G);
  tLight.material.color.set(0x331010); tGlow.visible = false;
  base(t); if (window.COVER) return cover('¿POR DÓNDE', 'SUBES?', 'ATAK TE PINTA LAS CUESTAS', 'GRATIS · SIN COBERTURA');
  if (t < T.am) { hudC('¿POR DÓNDE SUBES?', 300, -.3, t, 66, G); hudC('ATAK TE PINTA LAS CUESTAS', 425, at('ATAK'), t, 48, AM); }
  if (win(t, T.am, T.act)) { hudC('AMARILLO = SUAVE', 300, T.am, t, 60, '#ffd83d'); if (t > T.osc) hudC('OSCURO = EMPINADO', 420, T.osc, t, 54, WH); }
  if (t < T.act + .1 && t > T.am - .2) legend(t, T.am - .1, 1120);
  if (win(t, T.act, T.uno)) hudC('2 PASOS', 300, T.act, t, 66, G);
  if (win(t, T.uno, T.dos)) hudC('1 · ELEVATION TOOLS', 300, T.uno, t, 56, CY);
  if (win(t, T.dos, T.ahora)) hudC('2 · TERRAIN SLOPE', 300, T.dos, t, 58, CY);
  phoneFrame(t, T.uno + .1, T.ahora + .1, ui);
  if (win(t, T.ahora, T.solo)) { pill('CIMA', flag.clone().add(V(0, 2, 0)), T.ahora + .4, t, WH, -110);
    if (t < T.rod) hudC('EN LÍNEA RECTA', 300, T.recta, t, 58, RD); else { hudC('RODEANDO', 300, T.rod, t, 60, G); if (t > T.pero) hudC('MÁS LARGO · MUCHO MÁS SUAVE', 420, T.pero, t, 44, WH); }
    if (t > T.negro && t < T.rod + 1) pill('MUY EMPINADO', V(11, height(11, 3) + .5, 3), T.negro, t, RD, 120); }
  if (win(t, T.solo, T.ojo)) { hudC('DATOS DE ELEVACIÓN: GRATIS', 300, T.solo, t, 50, AM); if (t > T.cob - .4) hudC('SIN COBERTURA', 420, T.cob - .3, t, 50, G); hudC('NODOS CON ATAK · 80 € · ENLACE EN PERFIL', 1560, T.solo + .3, t, 34, WH); }
  if (win(t, T.ojo, T.fin)) { hudC('OJO', 300, T.ojo, t, 66, RD); hudC('NO VE HIELO NI PIEDRA SUELTA', 425, T.ojo + .6, t, 46, WH); }
  endCard(t, T.fin, 'MIRA LA CUESTA', 'ANTES DE SUBIR', ['GUÁRDALO PARA', 'TU PRÓXIMA SALIDA']);
  if (t < T.fin) subtitles(t); brand(); return out.toDataURL('image/jpeg', .92);
};
