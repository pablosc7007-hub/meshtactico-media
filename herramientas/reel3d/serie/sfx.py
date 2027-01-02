#!/usr/bin/env python3
"""Efectos sintetizados en local (sin ElevenLabs): sfx.py <reel> <dur> -> /tmp/w/out/<reel>-sfx.mp4
tiempos en segundos de la voz original (se dividen por 1.07)"""
import sys, subprocess, numpy as np, wave
EV = {
 'pendientes': dict(whoosh=[.1, 8.24, 17.4, 19.76, 24.1, 38.1], tap=[12.76, 15.65, 16.45], pop=[4, 6.32, 21, 28.7, 33], low=[23.2, 34]),
 'companero': dict(whoosh=[2.08, 9.28, 18.64, 24.16, 37.04, 40.8], tap=[11.12, 16.48, 17.88], pop=[3.84, 5.36, 13.36, 20.8, 21.48, 22.32, 27.2], low=[.1, 31.36, 34.64, 39.6]),
 'ajustes': dict(whoosh=[.1, 4.56, 13.76, 21.12, 30.72, 37.76], tap=[8, 10.6, 11.8, 15.76, 18.48, 23.36, 24.96, 29], pop=[2.48, 12.4, 17, 19.3, 26.4, 31.9], low=[]),
 'ign': dict(whoosh=[.2, 8.8, 10.64, 15.44, 21.8, 26.1, 37.5], tap=[11.9, 17.4, 19.1, 20.9, 24.3, 25.6, 31], pop=[3.04, 6.2, 7.3, 8.1, 13.7, 32.3, 34], low=[.3, 26.4]), }
r, D = sys.argv[1], float(sys.argv[2]); SR = 48000; n = int(D * SR); x = np.zeros(n); rng = np.random.default_rng(3)
def put(t, s, g):
    i = int(t / 1.07 * SR); m = min(len(s), n - i)
    if m > 0: x[i:i+m] += s[:m] * g
def lp(s, k): return np.convolve(s, np.ones(k) / k, 'same')
T = lambda d: np.arange(int(d * SR)) / SR
tw = T(.7); wh = lp(rng.standard_normal(len(tw)), 24) * np.sin(np.pi * tw / .7) ** 2; wh /= abs(wh).max()
tt = T(.09); tap = (np.sin(2*np.pi*1900*tt) * .6 + rng.standard_normal(len(tt)) * .4) * np.exp(-tt * 70)
tp = T(.35); pop = (np.sin(2*np.pi*880*tp) + .5*np.sin(2*np.pi*1320*tp)) * np.exp(-tp * 14) * np.minimum(1, tp / .004)
tl = T(1.2); low = np.sin(2*np.pi*(70*tl - 14*tl**2)) * np.exp(-tl * 3.2) * np.minimum(1, tl / .01)
for k, s, g in (('whoosh', wh, .20), ('tap', tap, .22), ('pop', pop, .07), ('low', low, .38)):
    for t in EV[r].get(k, []): put(t, s, g)
t = np.arange(n) / SR; pad = sum(np.sin(2*np.pi*f*t + p) * (1 + .4*np.sin(2*np.pi*.07*t + p)) for f, p in ((55, 0), (82.4, 1), (110, 2), (164.8, 4))) / 4
x += pad * .035 * np.minimum(1, t / 1.5) * np.minimum(1, (D - t) / 1.2)
x = np.clip(x, -1, 1); w = wave.open(f'/tmp/w/{r}.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype('<i2').tobytes()); w.close()
subprocess.run(['ffmpeg','-v','error','-y','-i',f'/tmp/w/out/{r}.mp4','-i',f'/tmp/w/{r}.wav','-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','192k','-shortest','-movflags','+faststart',f'/tmp/w/out/{r}-sfx.mp4'], check=True)
