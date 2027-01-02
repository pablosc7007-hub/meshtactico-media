const CLEAR = [[0,0,1]];
// HEIGHT
// relieve real (Cuerda Larga, Guadarrama) en rejilla 201x201 = vértices del terreno; 5555 m = 220 unidades, x1,25
const DEM = await (await fetch('serie/ign/dem.json')).json();
function height(x, z) { const u = Math.min(199.999, Math.max(0, (x / 220 + .5) * 200)), v = Math.min(199.999, Math.max(0, (z / 220 + .5) * 200)), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j;
  const h = (DEM[j][i] * (1 - a) + DEM[j][i + 1] * a) * (1 - b) + (DEM[j + 1][i] * (1 - a) + DEM[j + 1][i + 1] * a) * b; return (h - 1441) / 25.25 * 1.25; }
// /HEIGHT
KWS = /^(mapas|instituto|geográfico|atak|gratis|topográficos|curvas|arroyos|senderos|uno|dos|tres|mapa|import|manager|local|sd|mobile|topográfico|select|area|descárgala|cobertura|guárdalo|sígueme)$/;
const T = { son: at('Son'), cur: at('curvas'), arr: at('arroyos'), sen: at('senderos'), se: at('Se'), uno: at('Uno'), desc: at('descarga'), com: at('Comenta'), dos: at('Dos'), imp: at('Import'), loc: at('Local'), arch: at('archivo', 1), tres: at('Tres', 1), mob: at('Mobile'), topo: at('topográfico'), ya: at('Ya'), y: at('ahora'), sel: at('Select'), marca: at('marca'), des: at('descárgala'), asi: at('Así'), cob: at('cobertura'), fin: at('Guárdalo') };
const img = await new Promise((r, j) => { const i = new Image(); i.onload = () => r(i); i.onerror = j; i.src = 'serie/ign/map.jpg'; });
const mapTex = new THREE.Texture(img); mapTex.anisotropy = 16; mapTex.generateMipmaps = true; mapTex.minFilter = THREE.LinearMipmapLinearFilter; mapTex.needsUpdate = true; terrainMat.uniforms.uMap.value = mapTex;
trees.visible = trunks.visible = false; tower.visible = false;
const ME = [-10, 33]; const me = makePerson(...ME, 3); const C_C = new THREE.Color(0x3fd0ff);
const BX = [-32, 14, 14, 52]; const edge = []; for (const [ax, az, bx, bz] of [[0, 2, 1, 2], [1, 2, 1, 3], [1, 3, 0, 3], [0, 3, 0, 2]]) for (let i = 0; i < 14; i++) edge.push([BX[ax] + (BX[bx] - BX[ax]) * i / 14, BX[az] + (BX[bz] - BX[az]) * i / 14]); edge.push([BX[0], BX[2]]);
const zone = ground(edge, AMBER, .6, .9);
KEYS = [ [0, V(6, 128, 142), V(-4, 14, 14)], [T.son, V(-6, 116, 130), V(-5, 16, 14)], [T.se, V(-40, 74, 104), V(-8, 20, 14)], [T.uno + .3, V(-10, 112, 134), V(10, 12, 16)], [T.topo, V(4, 112, 134), V(12, 12, 16)], [T.y, V(-4, 110, 126), V(-8, 14, 22)], [T.asi, V(-14, 106, 128), V(-8, 16, 28)], [END + 3, V(-34, 90, 112), V(-8, 20, 24)] ];
function credit() { o.save(); o.textAlign = 'center'; o.font = '600 26px "Fira Sans"'; o.fillStyle = 'rgba(242,245,243,.85)'; o.shadowColor = '#000'; o.shadowBlur = 10; o.fillText('Mapa: © Instituto Geográfico Nacional · CC-BY 4.0', W / 2, 1660); o.restore(); }
function fileIcon(x, y, s) { o.fillStyle = '#1b2622'; rr(x, y, 70 * s, 88 * s, 10); o.fill(); o.strokeStyle = G; o.lineWidth = 4; o.stroke(); o.fillStyle = G; o.font = `800 ${24 * s}px "Fira Sans"`; o.textAlign = 'center'; o.fillText('XML', x + 35 * s, y + 54 * s); o.textAlign = 'left'; }
function thumb(x, y, w, h, sx, sy, sw) { o.save(); rr(x, y, w, h, 14); o.clip(); o.drawImage(img, sx, sy, sw, sw * h / w, x, y, w, h); o.restore(); o.strokeStyle = G; o.lineWidth = 3; rr(x, y, w, h, 14); o.stroke(); }
function ui(PX, PY, t) {
  if (t < T.dos) { o.fillStyle = '#121c18'; o.fillRect(PX, PY + 64, PW, 86); o.fillStyle = '#e8f2ec'; o.font = '800 32px "Fira Sans"'; o.fillText('Descargas', PX + 30, PY + 118); fileIcon(PX + 150, PY + 210, 2); o.fillStyle = WH; o.font = '700 32px "Fira Sans"'; o.textAlign = 'center'; o.fillText('IGN-Topo.xml', PX + PW / 2, PY + 450); const k = ease(prog(t, T.desc, T.desc + 1)); o.fillStyle = '#26332d'; o.fillRect(PX + 60, PY + 490, PW - 120, 12); o.fillStyle = G; o.fillRect(PX + 60, PY + 490, (PW - 120) * k, 12); if (k >= 1) { o.font = '800 30px "Fira Sans"'; o.fillText('✓ Descargado', PX + PW / 2, PY + 560); } o.textAlign = 'left'; return; }
  if (t < T.tres) { header(PX, PY, 'Import Manager'); if (t < T.loc + .4) { row(PX, PY + 180, 'Importar desde', 'Local SD', t > T.loc, AM); row(PX, PY + 284, '', 'Gallery', false, '#8fa69a'); row(PX, PY + 388, '', 'HTTP URL', false, '#8fa69a'); tap(PX + 220, PY + 222, t, T.loc); }
    else { const on = t > T.arch; row(PX, PY + 180, 'Download', 'IGN-Topo.xml', on, G); tap(PX + 220, PY + 222, t, T.arch); rr(PX + 40, PY + 320, PW - 80, 84, 42); o.fillStyle = on ? G : '#26332d'; o.fill(); o.fillStyle = on ? '#031008' : '#5f7569'; o.font = '800 36px "Fira Sans"'; o.textAlign = 'center'; o.fillText(on ? 'OK ✓' : 'OK', PX + PW / 2, PY + 375); o.textAlign = 'left'; } return; }
  header(PX, PY, 'Maps & Favorites'); const m = t > T.mob; ['IMAGERY', 'MOBILE', 'FAVS'].forEach((s, i) => { const on = m ? i === 1 : i === 0; o.font = '800 24px "Fira Sans"'; o.fillStyle = on ? WH : '#5f7569'; o.textAlign = 'center'; o.fillText(s, PX + 78 + i * 142, PY + 196); if (on) { o.fillStyle = CY; o.fillRect(PX + 14 + i * 142, PY + 212, 128, 5); } }); o.textAlign = 'left'; tap(PX + 220, PY + 188, t, T.mob);
  if (m) { const on = t > T.topo; row(PX, PY + 250, 'Mapa', 'IGN Topo', on, G); tap(PX + 220, PY + 292, t, T.topo); if (on) thumb(PX + 30, PY + 370, PW - 60, 330, 620, 1000, 700); } }
window.renderFrame = t => {
  const CV = window.COVER; if (CV) t = T.sen; setCamera(t); const U = terrainMat.uniforms;
  const b = t > T.topo - .05; U.uMapR.value = CV ? 400 : !b ? ease(prog(t, .15, 2.4)) * 190 : ease(prog(t, T.topo + .1, T.y)) * 190; U.uMapA.value = b ? 1 : 1 - ease(prog(t, T.uno - .1, T.uno + .7));
  U.uLineCol.value.set(.06, .75, .22).multiplyScalar(1);
  zone.setK(CV ? 0 : ease(prog(t, T.marca - .1, T.marca + .9))); me.visible = t > T.y; setMarker(markers[0], me.position, t > T.y && !CV ? prog(t, T.y, T.y + .4) : 0, t, C_C); base(t);
  if (CV) { cover('MAPAS DEL IGN', 'DENTRO DE ATAK', 'GRATIS Y SIN COBERTURA', 'CÓMO PONERLOS · 3 PASOS'); credit(); return out.toDataURL('image/jpeg', .93); }
  if (t < T.se) { hudC(t < T.son ? 'MAPAS DEL IGN EN ATAK' : 'TOPOGRÁFICO OFICIAL', 300, t < T.son ? -.3 : T.son, t, 62, G); if (t < T.son) hudC('GRATIS', 430, at('gratis'), t, 58, AM); else [['CURVAS DE NIVEL', T.cur], ['ARROYOS', T.arr], ['SENDEROS', T.sen]].forEach(([s, k], i) => hudC(s, 430 + i * 106, k, t, 48, [WH, CY, AM][i])); }
  if (win(t, T.se, T.uno)) hudC('EN 3 PASOS', 300, T.se, t, 66, CY);
  if (win(t, T.uno, T.dos)) { hudC('1 · EL ARCHIVO', 300, T.uno, t, 60, CY); if (t > T.com) { o.save(); const k = easeOutBack(prog(t, T.com, T.com + .35)); o.translate(310, 860); o.scale(k, k); rr(-250, -150, 500, 300, 44); o.fillStyle = 'rgba(4,10,12,.92)'; o.fill(); o.lineWidth = 4; o.strokeStyle = G; o.stroke(); o.textAlign = 'center'; o.textBaseline = 'middle'; o.fillStyle = WH; o.font = '700 56px "Fira Sans"'; o.fillText('Comenta', 0, -60); o.fillStyle = G; o.font = '800 120px "Fira Sans"'; o.fillText('MAPA', 0, 50); o.restore(); } }
  if (win(t, T.dos, T.tres)) hudC('2 · IMPÓRTALO', 300, T.dos, t, 60, CY);
  if (win(t, T.tres, T.ya)) hudC('3 · ELÍGELO EN MOBILE', 300, T.tres, t, 56, CY);
  NOSVC = false; phoneFrame(t, T.uno + .1, T.ya + .5, ui);
  if (win(t, T.ya, T.y)) hudC('¡YA LO TIENES!', 300, T.ya, t, 66, G);
  if (win(t, T.y, T.asi)) { hudC('ANTES DE SALIR', 300, T.y, t, 62, AM); if (t > T.sel) hudC('SELECT AREA', 420, T.sel, t, 54, WH); pill('TU ZONA', V(-9, height(-9, 52) + 2, 52), T.marca + .6, t, AM, 30);
    const k = prog(t, T.des, T.asi - .1); if (k > 0) { o.save(); rr(140, 1180, 800, 96, 48); o.fillStyle = 'rgba(4,10,12,.92)'; o.fill(); o.save(); rr(140, 1180, 800, 96, 48); o.clip(); o.fillStyle = 'rgba(57,255,122,.45)'; o.fillRect(140, 1180, 800 * ease(k), 96); o.restore(); o.strokeStyle = G; o.lineWidth = 4; rr(140, 1180, 800, 96, 48); o.stroke(); o.textAlign = 'center'; o.textBaseline = 'middle'; o.fillStyle = WH; o.font = '800 46px "Fira Sans"'; o.fillText(k < 1 ? `DESCARGANDO ${Math.round(ease(k) * 100)} %` : 'DESCARGADO ✓', W / 2, 1231); o.restore(); } }
  if (win(t, T.asi, T.fin)) { hudC('EL MAPA VA CONTIGO', 300, T.asi, t, 60, G); hudC('0 COBERTURA', 420, T.cob - .4, t, 56, RD); }
  if (U.uMapA.value > .3 && U.uMapR.value > 20 && t < T.fin) credit();
  endCard(t, T.fin, 'GUÁRDALO', 'Y SÍGUEME', ['COMENTA «MAPA»', 'Y TE PASO EL ARCHIVO']);
  if (t < T.fin) { const sh = U.uMapA.value * Math.min(1, U.uMapR.value / 90); if (sh > .02) { const g = o.createLinearGradient(0, 1270, 0, 1500); g.addColorStop(0, 'rgba(0,8,4,0)'); g.addColorStop(.3, `rgba(0,8,4,${.72 * sh})`); g.addColorStop(.75, `rgba(0,8,4,${.72 * sh})`); g.addColorStop(1, 'rgba(0,8,4,0)'); o.fillStyle = g; o.fillRect(0, 1270, W, 230); } subtitles(t); } brand(); return out.toDataURL('image/jpeg', .92);
};
