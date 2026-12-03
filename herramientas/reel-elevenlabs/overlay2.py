"""Overlay MESHTACTICO reel 14 (LoRa chirp) — streams RGBA frames to stdout."""
import json, math, sys, random
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

W, H, FPS = 1080, 1920, 30
CFG = json.load(open("work/layout2.json"))
DUR = CFG["dur"]
GREEN = (57, 255, 136); AMBER = (255, 181, 71); WHITE = (255, 255, 255); BLACK = (0, 0, 0)
GREY = (150, 165, 160)

def font(p, s, v=None):
    f = ImageFont.truetype(p, s)
    if v: f.set_variation_by_name(v)
    return f
F_SUB = font("fonts/Montserrat.ttf", 64, "Black")
F_HUD = font("fonts/JetBrainsMono.ttf", 28, "Bold")
F_HUDS = font("fonts/JetBrainsMono.ttf", 24, "Bold")
F_MONO = font("fonts/JetBrainsMono.ttf", 34, "Bold")
F_MONO_L = font("fonts/JetBrainsMono.ttf", 46, "ExtraBold")

def clamp(x, a=0.0, b=1.0): return max(a, min(b, x))
def ease_out(x): x = clamp(x); return 1 - (1 - x) ** 3
def ease_back(x):
    x = clamp(x); c1, c3 = 1.70158, 2.70158
    return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2
def fade(t, t0, t1, fin=0.18, fout=0.15):
    if t < t0 or t > t1: return 0.0
    return clamp((t - t0) / fin) * clamp((t1 - t) / fout)
def text_w(d, s, f):
    b = d.textbbox((0, 0), s, font=f); return b[2] - b[0], b[3] - b[1], b[1]
def draw_text(d, xy, s, f, fill, alpha=1.0, stroke=0):
    a = int(255 * alpha)
    d.text(xy, s, font=f, fill=fill + (a,), stroke_width=stroke, stroke_fill=BLACK + (int(a * 0.9),))
def brackets(d, x0, y0, x1, y1, L, col, a, w=4):
    c = col + (int(255 * a),)
    for (x, y, dx, dy) in [(x0, y0, 1, 1), (x1, y0, -1, 1), (x0, y1, 1, -1), (x1, y1, -1, -1)]:
        d.line([(x, y), (x + dx * L, y)], fill=c, width=w); d.line([(x, y), (x, y + dy * L)], fill=c, width=w)

# ---- words/chunks ----
words = [w for w in json.load(open("work/words2.json"))["words"] if w.get("type", "word") == "word"]
chunks, cur = [], []
for i, w in enumerate(words):
    w["text"] = w["text"].strip(); cur.append(w)
    nxt = words[i + 1] if i + 1 < len(words) else None
    gap = (nxt["start"] - w["end"]) if nxt else 9
    if w["text"][-1] in ".,:;" or len(cur) >= 3 or gap > 0.25:
        chunks.append(cur); cur = []
if cur: chunks.append(cur)
for i, c in enumerate(chunks):
    s = c[0]["start"] - 0.04
    e = chunks[i + 1][0]["start"] - 0.04 if i + 1 < len(chunks) else c[-1]["end"] + 0.4
    chunks[i] = {"words": c, "start": s, "end": min(e, c[-1]["end"] + 0.6)}

def layer_subs(d, t):
    for c in chunks:
        if c["start"] <= t < c["end"]:
            p = ease_out((t - c["start"]) / 0.12)
            parts = [w["text"].strip(".,:;").upper() for w in c["words"]]
            sp = 20
            wd = [text_w(d, s, F_SUB)[0] for s in parts]
            tot = sum(wd) + sp * (len(parts) - 1); f = F_SUB
            if tot > W - 160:
                f = font("fonts/Montserrat.ttf", int(64 * (W - 160) / tot), "Black")
                wd = [text_w(d, s, f)[0] for s in parts]; tot = sum(wd) + sp * (len(parts) - 1)
            x = (W - tot) / 2; y = CFG["sub_y"] + (1 - p) * 30
            for s, w, ww in zip(parts, c["words"], wd):
                active = w["start"] - 0.03 <= t
                col = GREEN if (active and t < w["end"] + 0.15) else WHITE
                if s in CFG["highlight_words"] and active: col = AMBER
                draw_text(d, (x, y), s, f, col, p, stroke=7); x += ww + sp
            return

def layer_hud(d, t):
    brackets(d, 40, 40, W - 40, H - 40, 70, GREEN, 0.55, 3)
    blink = 1.0 if int(t * 2) % 2 == 0 else 0.25
    d.ellipse([70, 82, 88, 100], fill=GREEN + (int(255 * blink),))
    draw_text(d, (102, 74), "MESHTACTICO", F_HUD, WHITE, 0.85)
    s = "LoRa 868 MHz"; tw, _, _ = text_w(d, s, F_HUDS)
    draw_text(d, (W - 70 - tw, 78), s, F_HUDS, GREEN, 0.8)

def tag_box(d, t, t0, t1, label, y, col=GREEN):
    a = fade(t, t0, t1, 0.15, 0.2)
    if a <= 0: return
    s = ease_back((t - t0) / 0.35)
    f = font("fonts/Anton-Regular.ttf", max(10, int(112 * (0.7 + 0.3 * s))))
    tw, th, top = text_w(d, label, f); padx, pady = 38, 26
    x0, x1 = (W - tw) / 2 - padx, (W + tw) / 2 + padx; y0, y1 = y - pady, y + th + pady + top
    d.rectangle([x0, y0, x1, y1], fill=(5, 12, 10, int(170 * a)))
    brackets(d, x0, y0, x1, y1, 26, col, a, 5)
    draw_text(d, ((W - tw) / 2, y - top + pady * 0.4), label, f, WHITE, a)
    pr = clamp((t - t0) / 0.6)
    d.line([(x0, y1 + 14), (x0 + (x1 - x0) * pr, y1 + 14)], fill=col + (int(255 * a),), width=4)

# ---- scope panel ----
PX0, PY0, PX1, PY1 = 90, 560, 990, 1300
rng = np.random.default_rng(7)
NOISE = rng.normal(0, 1, 6000)

def panel(d, a, title):
    d.rectangle([PX0, PY0, PX1, PY1], fill=(3, 10, 8, int(205 * a)))
    brackets(d, PX0, PY0, PX1, PY1, 34, GREEN, a, 4)
    # grid
    for i in range(1, 8):
        x = PX0 + (PX1 - PX0) * i / 8
        d.line([(x, PY0 + 8), (x, PY1 - 8)], fill=GREEN + (int(28 * a),), width=1)
    for j in range(1, 6):
        y = PY0 + (PY1 - PY0) * j / 6
        d.line([(PX0 + 8, y), (PX1 - 8, y)], fill=GREEN + (int(28 * a),), width=1)
    draw_text(d, (PX0 + 22, PY0 + 16), title, F_HUDS, GREEN, a * 0.9)

def glow_line(layer_list, pts, col, a, width):
    layer_list.append((pts, col, a, width))

def render_lines(img, lines):
    if not lines: return
    gl = Image.new("RGBA", (W, H), (0, 0, 0, 0)); gd = ImageDraw.Draw(gl)
    for pts, col, a, w in lines:
        gd.line(pts, fill=col + (int(255 * a),), width=w * 4, joint="curve")
    gl = gl.filter(ImageFilter.GaussianBlur(10))
    img.alpha_composite(gl)
    sd = ImageDraw.Draw(img)
    for pts, col, a, w in lines:
        sd.line(pts, fill=col + (int(255 * a),), width=w, joint="curve")

def scene_ruido(img, d, t, sc, lines):
    a = fade(t, sc["t0"], sc["t1"], 0.25, 0.2)
    if a <= 0: return
    panel(d, a, "SEÑAL NORMAL")
    u = (t - sc["t0"]) / (sc["t1"] - sc["t0"])
    noise_amp = 18 + 230 * ease_out(clamp((u - 0.25) / 0.55))
    cy = (PY0 + PY1) / 2; n = 260
    pts_s, pts_n = [], []
    k = int(t * 30 * 7)
    for i in range(n):
        x = PX0 + 20 + (PX1 - PX0 - 40) * i / (n - 1)
        ys = cy + 120 * math.sin(i / n * 6 * math.pi - t * 6)
        nz = NOISE[(i + k) % 6000] * noise_amp * 0.5
        pts_s.append((x, ys)); pts_n.append((x, cy + nz))
    glow_line(lines, pts_n, GREY, a * 0.85, 3)
    sa = a * clamp(1.15 - u)  # signal fades as noise wins
    glow_line(lines, pts_s, WHITE, sa, 5)
    lab = "RUIDO > SEÑAL" if u > 0.6 else "SEÑAL"
    col = AMBER if u > 0.6 else WHITE
    tw, _, _ = text_w(d, lab, F_MONO)
    draw_text(d, (PX1 - 24 - tw, PY1 - 60), lab, F_MONO, col, a)

def chirp_pts(x0, x1, ylo, yhi, phase):
    """spectrogram-style up-chirps: diagonal ramps that wrap."""
    segs = []
    nsym = 4
    wsym = (x1 - x0) / nsym
    for s in range(nsym):
        sx = x0 + s * wsym
        off = ((s * 0.37 + phase) % 1.0)
        # a ramp from off -> 1 then wrap 0 -> off
        y_at = lambda fr: yhi + (ylo - yhi) * fr
        xm = sx + wsym * (1 - off)
        segs.append([(sx, y_at(1 - (1 - off))), (xm, y_at(0))][::1])
        segs[-1] = [(sx, ylo - (ylo - yhi) * off), (xm, yhi)]
        if off > 0.02:
            segs.append([(xm, ylo), (sx + wsym, ylo - (ylo - yhi) * off)])
    return segs

def scene_chirp(img, d, t, sc, lines):
    a = fade(t, sc["t0"], sc["t1"], 0.25, 0.2)
    if a <= 0: return
    panel(d, a, "LoRa · FRECUENCIA / TIEMPO")
    u = (t - sc["t0"]) / (sc["t1"] - sc["t0"])
    # spectrogram half (top)
    x0, x1 = PX0 + 30, PX1 - 30
    ylo, yhi = PY0 + 380, PY0 + 70
    reveal = x0 + (x1 - x0) * ease_out(u / 0.7)
    for seg in chirp_pts(x0, x1, ylo, yhi, 0.0):
        (ax, ay), (bx, by) = seg
        if ax >= reveal: continue
        if bx > reveal:
            f = (reveal - ax) / (bx - ax); bx, by = reveal, ay + (by - ay) * f
        glow_line(lines, [(ax, ay), (bx, by)], GREEN, a, 6)
    draw_text(d, (PX0 + 22, PY0 + 60), "f ↑", F_HUDS, GREEN, a * 0.8)
    # waveform half (bottom): rising-frequency sine
    cy = PY0 + 560; n = 1100; pts = []
    for i in range(n):
        fr = i / (n - 1)
        x = x0 + (x1 - x0) * fr
        if x > reveal: break
        loc = (fr * 4) % 1.0
        ph = 2 * math.pi * (1.2 * loc + 3.2 * loc * loc)
        pts.append((x, cy + 95 * math.sin(ph + t * 2)))
    if len(pts) > 2: glow_line(lines, pts, GREEN, a, 3)
    # moving "note" dot
    if u > 0.1:
        nx = x0 + (x1 - x0) * ((t * 0.5) % 1.0)
        d.ellipse([nx - 9, PY0 + 450, nx + 9, PY0 + 468], fill=AMBER + (int(255 * a),))

def scene_bajo(img, d, t, sc, lines):
    a = fade(t, sc["t0"], sc["t1"], 0.25, 0.2)
    if a <= 0: return
    panel(d, a, "RECEPTOR")
    u = (t - sc["t0"]) / (sc["t1"] - sc["t0"])
    x0, x1 = PX0 + 30, PX1 - 30
    ylo, yhi = PY1 - 70, PY0 + 90
    # noise speckle (spectrogram noise)
    rs = np.random.default_rng(int(t * 30))
    pts = rs.random((520, 2))
    for px, py in pts:
        x = x0 + (x1 - x0) * px; y = yhi + (ylo - yhi) * py
        g = int(70 + 90 * rs.random())
        d.rectangle([x, y, x + 5, y + 5], fill=(g, g + 10, g + 5, int(200 * a)))
    lock = clamp((u - 0.45) / 0.15)
    ca = a * (0.22 + 0.78 * lock)
    for seg in chirp_pts(x0, x1, ylo, yhi, 0.0):
        glow_line(lines, seg, GREEN, ca, 4 if lock < 1 else 6)
    # scanning correlator window
    if u < 0.6:
        sx = x0 + (x1 - x0) * ((u / 0.6) % 1.0)
        d.rectangle([sx - 60, yhi, sx + 60, ylo], outline=AMBER + (int(200 * a),), width=3)
    if lock > 0:
        lab = "DETECTADO"
        f = F_MONO_L
        tw, th, top = text_w(d, lab, f)
        bx0, by0 = (W - tw) / 2 - 24, (PY0 + PY1) / 2 - th / 2 - 20
        d.rectangle([bx0, by0, bx0 + tw + 48, by0 + th + 40], fill=GREEN + (int(235 * a * lock),))
        draw_text(d, (bx0 + 24, by0 + 20 - top), lab, f, (8, 10, 12), a * lock)
    note = "SEÑAL < RUIDO"
    tw, _, _ = text_w(d, note, F_MONO)
    draw_text(d, (PX1 - 24 - tw, PY1 - 60), note, F_MONO, AMBER, a)

def scene_lento(img, d, t, sc, lines):
    a = fade(t, sc["t0"], sc["t1"], 0.25, 0.2)
    if a <= 0: return
    panel(d, a, "COMPROMISO")
    u = clamp((t - sc["t0"]) / (sc["t1"] - sc["t0"]))
    s = ease_out(clamp((u - 0.15) / 0.6))
    bars = [("VELOCIDAD", 0.92 - 0.75 * s, AMBER), ("ALCANCE", 0.22 + 0.72 * s, GREEN)]
    for i, (lab, v, col) in enumerate(bars):
        y = PY0 + 150 + i * 190
        draw_text(d, (PX0 + 40, y - 60), lab, F_MONO, WHITE, a)
        d.rectangle([PX0 + 40, y, PX1 - 40, y + 60], outline=col + (int(160 * a),), width=3)
        d.rectangle([PX0 + 46, y + 6, PX0 + 46 + (PX1 - PX0 - 92) * v, y + 54], fill=col + (int(230 * a),))
        arrow = "↓" if col == AMBER else "↑"
        draw_text(d, (PX1 - 90, y - 64), arrow, F_MONO_L, col, a)
    # message typing slowly
    msg = "EQUIPO 2: EN POSICIÓN ✓"
    n = int(len(msg) * clamp((u - 0.1) / 0.8))
    shown = msg[:n] + ("▌" if int(t * 3) % 2 == 0 else " ")
    fm = font("/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf", 40)
    d.rectangle([PX0 + 40, PY1 - 190, PX1 - 40, PY1 - 80], fill=(8, 20, 16, int(230 * a)), outline=GREEN + (int(140 * a),), width=2)
    draw_text(d, (PX0 + 70, PY1 - 160), shown, fm, GREEN, a)

def endcard(img, d, t, cfg):
    t0 = cfg["t0"]
    if t < t0: return
    a = clamp((t - t0) / 0.3)
    d.rectangle([0, 0, W, H], fill=(2, 6, 5, int(150 * a)))
    p = ease_back((t - t0) / 0.5)
    f = font("fonts/Anton-Regular.ttf", max(10, int(150 * (0.7 + 0.3 * p))))
    s = "MESHTACTICO"; tw, th, top = text_w(d, s, f); y = 600
    draw_text(d, ((W - tw) / 2, y - top), s, f, WHITE, a)
    d.line([((W - tw) / 2, y + th + 30), ((W - tw) / 2 + tw * clamp((t - t0) / 0.6), y + th + 30)], fill=GREEN + (int(255 * a),), width=6)
    sub = "COMUNICACIONES SIN COBERTURA"; sw, _, _ = text_w(d, sub, F_HUD)
    draw_text(d, ((W - sw) / 2, y + th + 60), sub, F_HUD, GREEN, a)
    t1 = t0 + 0.4
    if t >= t1:
        a2 = clamp((t - t1) / 0.25); p2 = ease_back((t - t1) / 0.4)
        f2 = font("fonts/Anton-Regular.ttf", max(10, int(104 * (0.7 + 0.3 * p2))))
        for i, (lab, col) in enumerate([("GUÁRDALO", GREEN), ("COMPÁRTELO", AMBER)]):
            tw2, th2, tp2 = text_w(d, lab, f2); yy = 1000 + i * 170
            d.rectangle([(W - tw2) / 2 - 30, yy - 20, (W + tw2) / 2 + 30, yy + th2 + 30], fill=col + (int(240 * a2),))
            draw_text(d, ((W - tw2) / 2, yy - tp2 + 4), lab, f2, (8, 10, 12), a2)

def cut_flash(d, t, cuts):
    for c in cuts:
        dt = t - c
        if 0 <= dt < 0.12:
            d.rectangle([0, 0, W, H], fill=GREEN + (int(45 * (1 - dt / 0.12)),))

SCENES = {"ruido": scene_ruido, "chirp": scene_chirp, "bajo": scene_bajo, "lento": scene_lento}

def render(t):
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
    cut_flash(d, t, CFG["cuts"])
    if t < CFG["endcard"]["t0"]:
        layer_hud(d, t)
        lines = []
        for sc in CFG["scenes"]:
            SCENES[sc["kind"]](img, d, t, sc, lines)
        render_lines(img, lines)
        d = ImageDraw.Draw(img)
        for tg in CFG["tags"]:
            tag_box(d, t, tg["t0"], tg["t1"], tg["label"], tg["y"], tuple(tg.get("col", GREEN)))
        layer_subs(d, t)
    else:
        endcard(img, d, t, CFG["endcard"])
    return img

if __name__ == "__main__":
    if len(sys.argv) > 1 and sys.argv[1] == "--still":
        for ts in sys.argv[2:]:
            render(float(ts)).save(f"work/ov2_{ts}.png")
        sys.exit()
    out = sys.stdout.buffer
    for i in range(int(round(DUR * FPS))):
        out.write(render(i / FPS).tobytes())
