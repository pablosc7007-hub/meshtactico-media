const WH = '#f2f5f3', CY = '#3fd0ff';
const WORDS = (await (await fetch('words___REEL__.json')).json()).map(([text, start, end]) => ({ text, start, end }));
const norm = s => s.replace(/[.,:…¿?¡!]/g, '').toLowerCase();
const at = (txt, n = 0) => { let c = 0; for (const w of WORDS) if (norm(w.text) === txt.toLowerCase() && c++ === n) return w.start / SP; console.log('NO WORD ' + txt); return 0; };
const END = WORDS[WORDS.length - 1].end / SP; window.END = END;
let KWS = /^$/;
const CH = []; { let cur = [];
  WORDS.forEach((w, i) => { cur.push(w); const len = cur.map(c => c.text).join(' ').length; const nxt = WORDS[i + 1];
    if (!nxt || /[.,:…]$/.test(w.text) && len > 8 || len + (nxt ? nxt.text.length : 0) > 19) { CH.push(cur); cur = []; } }); }
function subtitles(t) {
  const st = t * SP; let ch = null;
  for (let i = 0; i < CH.length; i++) { const a = CH[i][0].start - .05, nb = CH[i + 1] ? CH[i + 1][0].start - .05 : 99, e = Math.min(nb, CH[i][CH[i].length - 1].end + .5); if (st >= a && st < e) { ch = CH[i]; break; } }
  if (!ch) return; const y = 1400; o.textBaseline = 'alphabetic';
  const parts = ch.map(w => { const kw = KWS.test(norm(w.text)); o.font = kw ? '800 70px "Fira Sans"' : '500 70px "Fira Sans"'; return { txt: w.text, kw, w: o.measureText(w.text + ' ').width, t: w.start / SP }; });
  let x = (W - parts.reduce((a, b) => a + b.w, 0)) / 2;
  for (const pt of parts) { const k = prog(t, pt.t - .05, pt.t + .12);
    if (k > 0) { o.font = pt.kw ? '800 70px "Fira Sans"' : '500 70px "Fira Sans"'; o.globalAlpha = k; o.fillStyle = pt.kw ? KW : '#f2f5f3'; o.shadowColor = 'rgba(0,0,0,.85)'; o.shadowBlur = 18; o.fillText(pt.txt, x, y + (1 - k) * 18); o.shadowBlur = 0; o.globalAlpha = 1; }
    x += pt.w; }
}

let KEYS = []; const lookCur = new THREE.Vector3();
function setCamera(t) {
  let i = 0; while (i < KEYS.length - 2 && t > KEYS[i + 1][0]) i++;
  const [ta, pa, la] = KEYS[i], [tb, pb, lb] = KEYS[i + 1]; const k = ease(prog(t, ta, tb));
  camera.position.lerpVectors(pa, pb, k); lookCur.lerpVectors(la, lb, k); camera.updateProjectionMatrix(); camera.lookAt(lookCur); camera.updateMatrixWorld();
}
function rr(x, y, w, h, r) { o.beginPath(); o.roundRect(x, y, w, h, r); }
const PW = 440, PH = 760;
let CLOCK = '11:20', NOSVC = true;
function phoneFrame(t, t0, t1, draw) {
  if (t < t0 || t > t1) return;
  const kin = ease(prog(t, t0, t0 + .45)), kout = ease(prog(t, t1 - .4, t1));
  const PX = 600 + (1 - kin) * 520 + kout * 520, PY = 500;
  o.save(); o.globalAlpha = Math.min(kin, 1 - kout); o.shadowColor = 'rgba(0,0,0,.7)'; o.shadowBlur = 50;
  rr(PX - 14, PY - 14, PW + 28, PH + 28, 56); o.fillStyle = '#0b0d0e'; o.fill(); o.shadowBlur = 0;
  rr(PX - 14, PY - 14, PW + 28, PH + 28, 56); o.strokeStyle = '#2b3236'; o.lineWidth = 4; o.stroke();
  rr(PX, PY, PW, PH, 44); o.fillStyle = '#0a1210'; o.fill();
  o.save(); rr(PX, PY, PW, PH, 44); o.clip();
  o.fillStyle = '#8fa69a'; o.font = '600 22px "Fira Sans"'; o.textAlign = 'left'; o.textBaseline = 'alphabetic'; o.fillText(CLOCK, PX + 34, PY + 44);
  o.textAlign = 'right'; o.fillStyle = NOSVC ? '#ff6a5a' : '#8fa69a'; o.fillText(NOSVC ? 'SIN SERVICIO' : '4G', PX + PW - 34, PY + 44); o.textAlign = 'left';
  draw(PX, PY, t); o.restore(); o.restore();
}
function header(PX, PY, title) {
  o.fillStyle = '#121c18'; o.fillRect(PX, PY + 64, PW, 86);
  o.fillStyle = '#e8f2ec'; o.font = '800 32px "Fira Sans"'; o.fillText('ATAK', PX + 30, PY + 118);
  o.fillStyle = '#8fa69a'; o.font = '600 22px "Fira Sans"'; o.fillText(title, PX + 118, PY + 116);
}
function tap(x, y, t, t0) { const k = prog(t, t0, t0 + .5); if (k <= 0 || k >= 1) return; o.save(); o.globalAlpha *= 1 - k; o.strokeStyle = '#f2f5f3'; o.lineWidth = 4; o.beginPath(); o.arc(x, y, 14 + k * 40, 0, 6.3); o.stroke(); o.fillStyle = 'rgba(242,245,243,.5)'; o.beginPath(); o.arc(x, y, 16, 0, 6.3); o.fill(); o.restore(); }
function row(PX, y, label, text, hi, icon) {
  o.fillStyle = hi ? 'rgba(57,255,122,.16)' : '#0f1915'; o.fillRect(PX + 20, y, PW - 40, 84);
  if (hi) { o.fillStyle = G; o.fillRect(PX + 20, y, 6, 84); }
  o.fillStyle = icon; o.beginPath(); o.arc(PX + 64, y + 42, 18, 0, 6.3); o.fill();
  o.fillStyle = '#8fa69a'; o.font = '600 19px "Fira Sans"'; o.fillText(label, PX + 102, y + 34);
  o.fillStyle = '#e8f2ec'; o.font = '700 28px "Fira Sans"'; o.fillText(text, PX + 102, y + 66);
}
function hudC(text, y, t0, t, size, col) {
  const k = prog(t, t0, t0 + .35); if (k <= 0) return; const s = easeOutBack(k);
  o.save(); o.globalAlpha = Math.min(1, k * 1.5); o.translate(W / 2, y); o.scale(s, s);
  o.font = `800 ${size}px "Fira Sans"`; const w = o.measureText(text).width + size * 1.3, hh = size * 1.55;
  o.fillStyle = 'rgba(4,10,12,.88)'; o.beginPath(); o.roundRect(-w / 2, -hh / 2, w, hh, hh / 2); o.fill();
  o.lineWidth = 3; o.strokeStyle = col; o.stroke(); o.fillStyle = col; o.textAlign = 'center'; o.textBaseline = 'middle'; o.fillText(text, 0, 3);
  o.restore();
}

const win = (t, a, b) => t >= a && t < b;
const setMarker = (mk, p0, pop, t, col, i = 0) => { [mk.ring, mk.beam, mk.top].forEach(m => { m.visible = pop > .01; m.material.color.copy(col); });
  mk.ring.position.set(p0.x, p0.y + .15, p0.z); mk.beam.position.set(p0.x, p0.y + 9, p0.z); mk.top.position.set(p0.x, p0.y + 17, p0.z);
  const ph = (t * .8 + i * .3) % 1, s = Math.max(pop, .01); mk.ring.scale.setScalar((.6 + ph * 1.6) * s); mk.ring.material.opacity = 1 - ph; mk.beam.scale.y = s; mk.top.scale.setScalar(4.2 * s); };
function ground(pts, col, r = .42, up = .5) { // línea gruesa pegada al terreno, se dibuja con .k (0..1)
  const c = new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, height(x, z) + up, z)), false, 'centripetal'); const n = Math.max(40, pts.length * 4);
  const g = new THREE.TubeGeometry(c, n, r, 6, false); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: col, fog: false })); scene.add(m);
  m.setK = k => { g.setDrawRange(0, Math.floor(k * n) * 36); m.visible = k > 0; }; m.curve = c; return m; }
function base(t) { if (window.NOBLOOM) renderer.render(scene, camera); else composer.render(); o.globalAlpha = 1; o.drawImage(renderer.domElement, 0, 0); o.fillStyle = vig; o.fillRect(0, 0, W, H); filmGrain(t); }
function brand() { o.font = '800 30px "Fira Sans"'; o.fillStyle = 'rgba(57,255,122,.75)'; o.textAlign = 'left'; o.textBaseline = 'alphabetic'; o.fillText('MESHTACTICO', 54, 96); o.textAlign = 'start'; }
function cover(l1, l2, l3, tag) { o.save(); const gr = o.createLinearGradient(0, 0, 0, 950); gr.addColorStop(0, 'rgba(0,0,0,.85)'); gr.addColorStop(.6, 'rgba(0,0,0,.5)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); o.fillStyle = gr; o.fillRect(0, 0, W, 950);
  const fit = (txt, y, size, col) => { o.font = `800 ${size}px "Fira Sans"`; const w = o.measureText(txt).width; if (w > 940) o.font = `800 ${Math.floor(size * 940 / w)}px "Fira Sans"`; o.fillStyle = col; o.fillText(txt, W / 2, y); };
  o.textAlign = 'center'; o.textBaseline = 'middle'; o.shadowColor = 'rgba(0,0,0,.9)'; o.shadowBlur = 30; fit(l1, 340, 132, WH); fit(l2, 480, 132, WH); o.shadowColor = 'rgba(57,255,122,.5)'; fit(l3, 620, 96, G); o.restore();
  hudC(tag, 1500, -1, 9, 58, AM); brand(); return out.toDataURL('image/jpeg', .93); }
function endCard(t, t0, l1, l2, sub) { const ke = prog(t, t0, t0 + .4); if (ke <= 0) return; o.save(); o.globalAlpha = ke * .8; o.fillStyle = '#000'; o.fillRect(0, 0, W, H); o.globalAlpha = ke; o.textAlign = 'center'; o.textBaseline = 'middle';
  o.font = '800 92px "Fira Sans"'; o.fillStyle = G; o.shadowColor = 'rgba(57,255,122,.6)'; o.shadowBlur = 36; o.fillText(l1, W / 2, H / 2 - 150); o.fillText(l2, W / 2, H / 2 - 40); o.shadowBlur = 0;
  o.globalAlpha = prog(t, t0 + .3, t0 + .7); o.font = '800 54px "Fira Sans"'; o.fillStyle = WH; sub.forEach((s, i) => o.fillText(s, W / 2, H / 2 + 110 + i * 70)); o.restore(); }
