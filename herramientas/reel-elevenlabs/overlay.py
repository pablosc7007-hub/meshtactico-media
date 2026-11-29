"""Overlay renderer MESHTACTICO — streams RGBA frames (1080x1920) to stdout."""
import json, math, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter

W, H, FPS = 1080, 1920, 30
DUR = float(sys.argv[1]) if len(sys.argv) > 1 else 40.9
CFG = json.load(open("work/layout.json"))

GREEN = (57, 255, 136)
AMBER = (255, 181, 71)
WHITE = (255, 255, 255)
BLACK = (0, 0, 0)

def font(path, size, var=None):
    f = ImageFont.truetype(path, size)
    if var:
        f.set_variation_by_name(var)
    return f

F_SUB = font("fonts/Montserrat.ttf", 64, "Black")
F_TAG = font("fonts/Anton-Regular.ttf", 120)
F_BIG = font("fonts/Anton-Regular.ttf", 150)
F_MID = font("fonts/Anton-Regular.ttf", 92)
F_HUD = font("fonts/JetBrainsMono.ttf", 28, "Bold")
F_HUDS = font("fonts/JetBrainsMono.ttf", 24, "Bold")
F_PRICE = font("fonts/Anton-Regular.ttf", 84)
F_LIST = font("fonts/Montserrat.ttf", 62, "Black")

# ---------- easing ----------
def clamp(x, a=0.0, b=1.0):
    return max(a, min(b, x))

def ease_out(x):
    x = clamp(x)
    return 1 - (1 - x) ** 3

def ease_back(x):
    x = clamp(x)
    c1, c3 = 1.70158, 2.70158
    return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2

def fade(t, t0, t1, fin=0.18, fout=0.15):
    if t < t0 or t > t1:
        return 0.0
    return clamp((t - t0) / fin) * clamp((t1 - t) / fout)

# ---------- words / chunks ----------
words = [w for w in json.load(open("work/words_raw.json"))["words"] if w.get("type", "word") == "word"]
for w in words:
    w["text"] = w["text"].strip()

chunks, cur = [], []
for i, w in enumerate(words):
    cur.append(w)
    end_punct = w["text"][-1] in ".,:;"
    nxt = words[i + 1] if i + 1 < len(words) else None
    gap = (nxt["start"] - w["end"]) if nxt else 9
    if end_punct or len(cur) >= 3 or gap > 0.25:
        chunks.append(cur)
        cur = []
if cur:
    chunks.append(cur)
for i, c in enumerate(chunks):
    c_start = c[0]["start"] - 0.04
    c_end = chunks[i + 1][0]["start"] - 0.04 if i + 1 < len(chunks) else c[-1]["end"] + 0.4
    chunks[i] = {"words": c, "start": c_start, "end": min(c_end, c[-1]["end"] + 0.6)}

def clean(s):
    return s.strip(".,:;").upper()

# ---------- drawing helpers ----------
def text_w(draw, s, f):
    b = draw.textbbox((0, 0), s, font=f)
    return b[2] - b[0], b[3] - b[1], b[1]

def draw_text(draw, xy, s, f, fill, alpha=1.0, stroke=0, stroke_fill=BLACK):
    a = int(255 * alpha)
    draw.text(xy, s, font=f, fill=fill + (a,), stroke_width=stroke, stroke_fill=stroke_fill + (int(a * 0.9),))

def corner_brackets(d, x0, y0, x1, y1, L, col, a, w=4):
    c = col + (int(255 * a),)
    for (x, y, dx, dy) in [(x0, y0, 1, 1), (x1, y0, -1, 1), (x0, y1, 1, -1), (x1, y1, -1, -1)]:
        d.line([(x, y), (x + dx * L, y)], fill=c, width=w)
        d.line([(x, y), (x, y + dy * L)], fill=c, width=w)

# ---------- layers ----------
def layer_hud(d, t):
    a = 0.85
    corner_brackets(d, 40, 40, W - 40, H - 40, 70, GREEN, 0.55, 3)
    blink = 1.0 if int(t * 2) % 2 == 0 else 0.25
    d.ellipse([70, 82, 88, 100], fill=GREEN + (int(255 * blink),))
    draw_text(d, (102, 74), "MESHTACTICO", F_HUD, WHITE, a)
    s = "LoRa 868 MHz"
    tw, _, _ = text_w(d, s, F_HUDS)
    draw_text(d, (W - 70 - tw, 78), s, F_HUDS, GREEN, 0.8)

def layer_subs(d, t):
    for c in chunks:
        if c["start"] <= t < c["end"]:
            ws = c["words"]
            p = ease_out((t - c["start"]) / 0.12)
            parts = [clean(w["text"]) for w in ws]
            space = 20
            widths = [text_w(d, s, F_SUB)[0] for s in parts]
            total = sum(widths) + space * (len(parts) - 1)
            scale_ok = total <= W - 160
            f = F_SUB if scale_ok else font("fonts/Montserrat.ttf", int(64 * (W - 160) / total), "Black")
            if not scale_ok:
                widths = [text_w(d, s, f)[0] for s in parts]
                total = sum(widths) + space * (len(parts) - 1)
            x = (W - total) / 2
            y = CFG["sub_y"] + (1 - p) * 30
            for s, w, wd in zip(parts, ws, widths):
                active = w["start"] - 0.03 <= t
                col = GREEN if (active and t < w["end"] + 0.15) else WHITE
                if s in CFG.get("highlight_words", []):
                    col = AMBER if active else WHITE
                draw_text(d, (x, y), s, f, col, p, stroke=7)
                x += wd + space
            return

def tag_box(img, d, t, t0, t1, label, y, col=GREEN):
    """Scene keyword: Anton label in a pill with brackets, pops in."""
    a = fade(t, t0, t1, 0.15, 0.2)
    if a <= 0:
        return
    s = ease_back((t - t0) / 0.35)
    f = font("fonts/Anton-Regular.ttf", max(10, int(112 * (0.7 + 0.3 * s))))
    tw, th, top = text_w(d, label, f)
    padx, pady = 38, 26
    x0 = (W - tw) / 2 - padx
    x1 = (W + tw) / 2 + padx
    y0 = y - pady
    y1 = y + th + pady + top
    d.rectangle([x0, y0, x1, y1], fill=(5, 12, 10, int(170 * a)))
    corner_brackets(d, x0, y0, x1, y1, 26, col, a, 5)
    draw_text(d, ((W - tw) / 2, y - top + pady * 0.4), label, f, WHITE, a)
    # thin scanning line under
    prog = clamp((t - t0) / 0.6)
    d.line([(x0, y1 + 14), (x0 + (x1 - x0) * prog, y1 + 14)], fill=col + (int(255 * a),), width=4)

def price_tag(d, t, t0, t1, text, anchor, label_xy, col):
    a = fade(t, t0, t1, 0.12, 0.2)
    if a <= 0:
        return
    p = ease_out((t - t0) / 0.35)
    ax, ay = anchor
    lx, ly = label_xy
    # dot at the object
    r = 10 + 6 * math.sin(t * 8)
    d.ellipse([ax - r, ay - r, ax + r, ay + r], outline=col + (int(255 * a),), width=4)
    d.ellipse([ax - 6, ay - 6, ax + 6, ay + 6], fill=col + (int(255 * a),))
    # leader line grows
    ex, ey = ax + (lx - ax) * p, ay + (ly - ay) * p
    d.line([(ax, ay), (ex, ey)], fill=col + (int(255 * a),), width=4)
    if p > 0.6:
        aa = a * clamp((p - 0.6) / 0.4)
        tw, th, top = text_w(d, text, F_PRICE)
        bx0, by0 = lx - tw / 2 - 26, ly - th - top - 34
        bx1, by1 = lx + tw / 2 + 26, ly - 8
        d.rectangle([bx0, by0, bx1, by1], fill=col + (int(235 * aa),))
        draw_text(d, (lx - tw / 2, by0 + 14 - top + 4), text, F_PRICE, (8, 10, 12), aa)

def checklist(d, t, items, x, y0, dy, t_end):
    for i, (t0, sym, label, col) in enumerate(items):
        a = fade(t, t0, t_end, 0.12, 0.2)
        if a <= 0:
            continue
        p = ease_out((t - t0) / 0.3)
        xx = x - (1 - p) * 60
        y = y0 + i * dy
        d.rectangle([xx, y, xx + 74, y + 74], fill=col + (int(230 * a),))
        fs = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 52)
        sw, sh, st = text_w(d, sym, fs)
        draw_text(d, (xx + 37 - sw / 2, y + 37 - sh / 2 - st), sym, fs, (8, 10, 12), a)
        draw_text(d, (xx + 100, y + 4), label, F_LIST, WHITE, a, stroke=6)

def big_math(d, t, cfg):
    # "10 × 80 € = 800 €"  then  "1 RADIO = MILES €"
    y = cfg["y"]
    a1 = fade(t, cfg["t1"], cfg["tend"], 0.15, 0.2)
    if a1 > 0:
        p = ease_back((t - cfg["t1"]) / 0.4)
        f = font("fonts/Anton-Regular.ttf", max(10, int(120 * (0.6 + 0.4 * p))))
        s1 = "10 NODOS"
        tw, th, top = text_w(d, s1, f)
        draw_text(d, ((W - tw) / 2, y - top), s1, f, WHITE, a1, stroke=6)
        a2 = fade(t, cfg["t2"], cfg["tend"], 0.15, 0.2)
        if a2 > 0:
            p2 = ease_back((t - cfg["t2"]) / 0.4)
            f2 = font("fonts/Anton-Regular.ttf", max(10, int(170 * (0.6 + 0.4 * p2))))
            s2 = "800 €"
            tw, th2, top2 = text_w(d, s2, f2)
            draw_text(d, ((W - tw) / 2, y + 140 - top2), s2, f2, GREEN, a2, stroke=7)
    a3 = fade(t, cfg["t3"], cfg["tend"], 0.15, 0.2)
    if a3 > 0:
        p3 = ease_out((t - cfg["t3"]) / 0.3)
        s3 = "1 RADIO = MILES DE €"
        f3 = font("fonts/Anton-Regular.ttf", 84)
        tw, th3, top3 = text_w(d, s3, f3)
        yy = y + 360
        bx0, bx1 = (W - tw) / 2 - 28, (W + tw) / 2 + 28
        d.rectangle([bx0, yy - 14, bx0 + (bx1 - bx0) * p3, yy + th3 + 22], fill=AMBER + (int(235 * a3),))
        if p3 > 0.5:
            draw_text(d, ((W - tw) / 2, yy - top3 + 4), s3, f3, (8, 10, 12), a3)

def endcard(img, d, t, cfg):
    t0 = cfg["t0"]
    if t < t0:
        return
    a = clamp((t - t0) / 0.3)
    d.rectangle([0, 0, W, H], fill=(2, 6, 5, int(150 * a)))
    p = ease_back((t - t0) / 0.5)
    f = font("fonts/Anton-Regular.ttf", max(10, int(150 * (0.7 + 0.3 * p))))
    s = "MESHTACTICO"
    tw, th, top = text_w(d, s, f)
    y = 640
    draw_text(d, ((W - tw) / 2, y - top), s, f, WHITE, a)
    d.line([((W - tw) / 2, y + th + 30), ((W - tw) / 2 + tw * clamp((t - t0) / 0.6), y + th + 30)], fill=GREEN + (int(255 * a),), width=6)
    sub = "COMUNICACIONES SIN COBERTURA"
    sw, sh, st = text_w(d, sub, F_HUD)
    draw_text(d, ((W - sw) / 2, y + th + 60), sub, F_HUD, GREEN, a)
    t1 = t0 + 0.45
    if t >= t1:
        a2 = clamp((t - t1) / 0.25)
        p2 = ease_back((t - t1) / 0.4)
        f2 = font("fonts/Anton-Regular.ttf", max(10, int(110 * (0.7 + 0.3 * p2))))
        c1 = "COMENTA"
        c2 = "NODO"
        w1, h1, t1p = text_w(d, c1, f2)
        w2, h2, t2p = text_w(d, c2, f2)
        gap = 30
        total = w1 + gap + w2 + 60
        x = (W - total) / 2
        yy = 1080
        draw_text(d, (x, yy - t1p), c1, f2, WHITE, a2)
        bx0 = x + w1 + gap
        pulse = 1 + 0.04 * math.sin((t - t1) * 7)
        cx, cy = bx0 + (w2 + 60) / 2, yy + h2 / 2
        hw, hh = (w2 + 60) / 2 * pulse, (h2 + 50) / 2 * pulse
        d.rectangle([cx - hw, cy - hh, cx + hw, cy + hh], fill=GREEN + (int(255 * a2),))
        draw_text(d, (bx0 + 30, yy - t2p), c2, f2, (8, 10, 12), a2)

def cut_flash(d, t, cuts):
    for c in cuts:
        dt = t - c
        if 0 <= dt < 0.12:
            a = 1 - dt / 0.12
            d.rectangle([0, 0, W, H], fill=GREEN + (int(45 * a),))

def render(t):
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    cut_flash(d, t, CFG["cuts"])
    end_t0 = CFG["endcard"]["t0"]
    if t < end_t0:
        layer_hud(d, t)
        for tg in CFG["tags"]:
            tag_box(img, d, t, tg["t0"], tg["t1"], tg["label"], tg["y"], tuple(tg.get("col", GREEN)))
        for pt in CFG["prices"]:
            price_tag(d, t, pt["t0"], pt["t1"], pt["text"], pt["anchor"], pt["label"], tuple(pt["col"]))
        for cl in CFG["checklists"]:
            checklist(d, t, [(i[0], i[1], i[2], tuple(i[3])) for i in cl["items"]], cl["x"], cl["y"], cl["dy"], cl["tend"])
        if "math" in CFG:
            big_math(d, t, CFG["math"])
        layer_subs(d, t)
    else:
        endcard(img, d, t, CFG["endcard"])
    return img

if __name__ == "__main__":
    if len(sys.argv) > 2 and sys.argv[2] == "--still":
        for ts in sys.argv[3:]:
            render(float(ts)).save(f"work/ov_{ts}.png")
        sys.exit()
    out = sys.stdout.buffer
    n = int(round(DUR * FPS))
    for i in range(n):
        out.write(render(i / FPS).tobytes())
