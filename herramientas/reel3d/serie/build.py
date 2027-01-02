#!/usr/bin/env python3
"""Genera scene_<reel>.html = base común (escena de scene_vuelta.html) + serie/comun.js + serie/<reel>.js + words_<reel>.json"""
import re, sys, pathlib
here = pathlib.Path(__file__).parent; root = here.parent
s = (root / 'scene_vuelta.html').read_text()
head = s[:s.index('// ---------- breadcrumbs ----------')]
# sin camino del coche: cada reel dice dónde no quiere árboles (CLEAR)
a = head.index('// ---------- path (car -> person)'); b = head.index('// ---------- trees ----------')
head = head[:a] + head[b:]
head = head.replace("if (BREAD.some(b => Math.hypot(b.x - x, b.z - z) < 3.2) || Math.hypot(x - CAR[0], z - CAR[1]) < 7 || TEAM.some(([px, pz]) => Math.hypot(px - x, pz - z) < 4)) continue;",
  "if (CLEAR.some(([px, pz, pr]) => Math.hypot(px - x, pz - z) < pr)) continue;")
head = head.replace("const TEAM = [[25, 3], [5, -17]];", "")
# sombreador: capa de pendiente (Terrain Slope)
head = head.replace("uLineCol: { value: new THREE.Vector3(.06, .75, .22) } };", "uLineCol: { value: new THREE.Vector3(.06, .75, .22) }, uSlR: { value: 0 }, uSlA: { value: 0 }, uMap: { value: null }, uMapR: { value: 0 }, uMapA: { value: 0 } };")
head = head.replace("sh.fragmentShader = 'uniform vec3 uLineCol;", "sh.fragmentShader = 'uniform sampler2D uMap; uniform float uMapR; uniform float uMapA; uniform float uSlR; uniform float uSlA; uniform vec3 uLineCol;")
head = head.replace("totalEmissiveRadiance += uLineCol*(l1*.14+l5*.45); }`", """totalEmissiveRadiance += uLineCol*(l1*.14+l5*.45);
      vec3 sn = normalize(cross(dFdx(vWP), dFdy(vWP))); float sl = degrees(acos(clamp(abs(sn.y),0.,1.)));
      float d = length(vWP.xz - vec2(12.,-14.)); float mk = (1.-smoothstep(uSlR-3.,uSlR,d))*uSlA;
      vec3 sc = vec3(1.,.8,.08); sc = mix(sc, vec3(1.,.42,.04), smoothstep(22.,26.,sl)); sc = mix(sc, vec3(.9,.05,.06), smoothstep(30.,34.,sl));
      sc = mix(sc, vec3(.75,.05,.6), smoothstep(38.,41.,sl)); sc = mix(sc, vec3(.12,.08,.75), smoothstep(44.,47.,sl)); sc = mix(sc, vec3(.01,.01,.03), smoothstep(50.,53.,sl));
      float band = smoothstep(13.,16.,sl)*mk*.88; diffuseColor.rgb = mix(diffuseColor.rgb, sc*.5, band); totalEmissiveRadiance = mix(totalEmissiveRadiance, sc*.3, band);
      totalEmissiveRadiance += vec3(1.,.85,.4)*exp(-abs(d-uSlR)*.55)*uSlA*step(uSlR,150.)*.6;
      float md = length(vWP.xz - vec2(-5.,15.)); float mm = (1.-smoothstep(uMapR-2.,uMapR,md))*uMapA; vec3 mc = pow(texture2D(uMap, vec2(vWP.x/220.+.5, .5-vWP.z/220.)).rgb, vec3(2.2));
      diffuseColor.rgb = mix(diffuseColor.rgb, mc*.55, mm); totalEmissiveRadiance = mix(totalEmissiveRadiance, mc*.3, mm);
      totalEmissiveRadiance += vec3(.3,1.,.5)*exp(-abs(md-uMapR)*.6)*uMapA*step(1.,uMapR)*step(uMapR,160.)*.8; }`""")
head = head.replace('/fwidth(s1)', '/max(fwidth(s1),1e-4)').replace('/fwidth(s5)', '/max(fwidth(s5),1e-4)')  # terreno plano = 0/0 = NaN = bloques negros con el bloom
assert 'uSlR-3.' in head and 'uMapR-2.' in head and 'CLEAR.some' in head
comun = (here / 'comun.js').read_text()
tail = "\nPromise.all([500, 600, 700, 800].map(w => document.fonts.load(w + ' 40px \"Fira Sans\"'))).then(() => { window.READY = true; });\n</script></body></html>"
for r in sys.argv[1:]:
    js = (here / f'{r}.js').read_text()
    clear = re.search(r'^const CLEAR = .*$', js, re.M).group(0); js = js.replace(clear, '')
    hgt = re.search(r'// HEIGHT\n(.*?)// /HEIGHT\n', js, re.S); hd = head
    if hgt:
        js = js.replace(hgt.group(0), ''); i = hd.index('function height('); hd = hd[:i] + hgt.group(1) + hd[hd.index('const clamp01'):]
    h = hd.replace('// ---------- trees ----------', clear + '\n// ---------- trees ----------')
    (root / f'scene_{r}.html').write_text(h + comun.replace('__REEL__', r) + js + tail)
