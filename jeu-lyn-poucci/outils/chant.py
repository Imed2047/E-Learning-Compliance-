"""Fait chanter de vraies paroles : Supertonic 3 dit chaque vers, puis WORLD (pyworld) pose chaque syllabe sur sa note.
Usage : python outils/chant.py <supertonic> <whisper> <dossier voix> <cache>      (paroles : js/chansons.js, syllabes séparées par « · »)
Chaque vers est réécouté par Whisper ; on garde l'essai le mieux compris."""
import sys, json, os, re, subprocess, base64, difflib, unicodedata, hashlib
from concurrent.futures import ProcessPoolExecutor
import numpy as np, sherpa_onnx as so, pyworld as pw
SR = 44100; BPM = 100; B = 60 / BPM; FP = 5.; NF = 1000 / FP
# hauteur du corps de la voix (formants), voix, décalage en demi-tons
QUI = {'L': (0, 1.12, 0), 'R': (1, 1.12, 0), 'A': (9, 1.0, -12)}; TON = -3
RY = {3: [0, 1, 2], 4: [0, .5, 1, 2], 5: [0, .5, 1, 1.5, 2], 6: [0, .5, 1, 1.5, 2, 2.5], 7: [0, .5, 1, 1.5, 2, 2.5, 3]}
hz = lambda n: 440 * 2 ** ((n - 69) / 12)
def notes(l, n):  # adapte les cinq notes de la mesure au nombre de syllabes
    return {3: [l[0], l[2], l[4]], 4: [l[0], l[1], l[2], l[4]], 5: l, 6: l[:4] + [l[4], l[4]], 7: [l[0], l[0]] + l[1:4] + [l[4], l[4]]}[n]
T = None
def tts(mod):
    global T; c = so.OfflineTtsConfig(); s = c.model.supertonic
    for k in ('duration_predictor', 'text_encoder', 'vector_estimator', 'vocoder'): setattr(s, k, f'{mod}/{k}.int8.onnx')
    s.tts_json, s.unicode_indexer, s.voice_style = f'{mod}/tts.json', f'{mod}/unicode_indexer.bin', f'{mod}/voice.bin'; c.model.num_threads = 1; T = so.OfflineTts(c)
def dit(txt, sid, essai=0):
    ar = 'Khenchela' in txt; txt = 'خَنْشَلَة!' if ar else txt.replace('Rouen', 'Rouant').replace('Lyn', 'Line').replace('Poucci', 'Poutchi').replace('Yennayer', 'Yennayère')
    g = so.GenerationConfig(); g.sid = sid; g.speed = [.84, .79, .74, .9, .69, .97, .82, .87][essai]; g.num_steps = 16 + essai; g.extra = {'lang': 'ar' if ar else 'fr'}; s = T.generate(txt, g); return np.array(s.samples, np.float64)
def noyaux(sp, f0, n):  # n noyaux de syllabes : voyelles les plus sonores, régulièrement réparties
    fr = np.arange(sp.shape[1]) * SR / 2 / (sp.shape[1] - 1); e = np.log(sp[:, (fr > 250) & (fr < 3200)].sum(1) + 1e-12); k = np.hanning(11); k /= k.sum(); e = np.convolve(np.pad(e, 5, 'edge'), k, 'valid')
    e = np.clip((e - np.percentile(e, 98)), -7, 0); e = np.where(f0 > 0, e, -7.); large = np.convolve(np.pad(e, 12, 'edge'), np.ones(25) / 25, 'valid'); s = (e - large) + .35 * e; v = np.where(e > -4)[0]; a, b = v[0], v[-1]; N = len(e); pas = (b - a) / n
    D = np.full((n, N), -1e9); Q = np.zeros((n, N), int); t = np.arange(N); D[0] = np.where((t >= a) & (t < a + 1.6 * pas), s, -1e9)
    for i in range(1, n):
        for j in range(a + int(8 * i), b + 1):
            lo, hi = max(a, int(j - 2.4 * pas)), j - 14
            if hi <= lo: continue
            d = np.arange(lo, hi); c = D[i - 1, lo:hi] - .55 * np.log((j - d) / pas) ** 2; m = c.argmax(); D[i, j] = c[m] + s[j]; Q[i, j] = lo + m
    fin = np.where(t > b - 1.7 * pas, 0, -5); j = int((D[-1] + fin).argmax()); r = [j]
    for i in range(n - 1, 0, -1): j = Q[i, j]; r.append(j)
    return r[::-1], a, b, e
def chante(txt, nts, qui, essai=0, dernier=False):
    sid, corps, dec = QUI[qui]; ps = [p for p in re.split(r'[·\s]+', txt) if re.search(r'\w', p)]; n = len(ps); x = dit(txt.replace('·', ''), sid, essai)
    f0, t = pw.harvest(x, SR, f0_floor=70, f0_ceil=600, frame_period=FP); f0 = pw.stonemask(x, f0, t, SR); sp = pw.cheaptrick(x, f0, t, SR); ap = pw.d4c(x, f0, t, SR)
    K, a, b, e = noyaux(sp, f0, n)
    # attaque de chaque voyelle : juste après le creux qui la précède
    at = [];
    for i, k in enumerate(K): lo = K[i - 1] if i else max(0, a - 4); m = lo + int(e[lo:k + 1].argmin()); at.append(int(round(m + .55 * (k - m))) if k > m else k)
    r = RY[n]; av = .34; cible = [(av + q * B) * NF for q in r]; fin = min(cible[-1] + 1.55 * B * NF, (av + 3.75 * B) * NF)
    src, dst = [], []; d0 = max(0, a - 26); src.append(d0); dst.append(max(0, cible[0] - (at[0] - d0)))
    for i in range(n):  # consonnes à vitesse naturelle, voyelles étirées
        src.append(at[i]); dst.append(cible[i])
        nx = at[i + 1] if i < n - 1 else b + 14; dn = cible[i + 1] if i < n - 1 else fin; co = min((nx - K[i]) * .62, (dn - cible[i]) * .5); s2 = nx - co; d2 = dn - co
        if s2 > at[i] + 2 and d2 > cible[i] + 2: src.append(s2); dst.append(d2)
    src.append(min(len(f0) - 1, b + 14)); dst.append(fin); src, dst = np.array(src, float), np.array(dst, float); g = np.concatenate([[1], np.diff(dst) > .5]).astype(bool); src, dst = src[g], dst[g]
    N = int(4.6 * B * NF); q = np.interp(np.arange(N), dst, src); hors = (np.arange(N) < dst[0]) | (np.arange(N) > dst[-1]); i0 = np.clip(q.astype(int), 0, len(f0) - 2); w = (q - i0)[:, None]
    L = np.log(sp + 1e-16); S = np.exp(L[i0] * (1 - w) + L[i0 + 1] * w); A = ap[i0] * (1 - w) + ap[i0 + 1] * w; vo = f0[np.round(q).astype(int).clip(0, len(f0) - 1)] > 0
    fr = np.arange(S.shape[1]); S = np.stack([np.interp(fr / corps, fr, y) for y in S])
    P = np.zeros(N); cur = np.array(notes(nts, n), float) + dec + TON
    for i in range(n): P[int(cible[i] - (9 if i else 99)):] = cur[i]
    P = np.where(P == 0, cur[0], P); k = np.hanning(17); k /= k.sum(); P = np.convolve(np.pad(P, 8, 'edge'), k, 'valid')
    tt = np.arange(N) / NF; dl = tt - cible[-1] / NF; P += np.clip((dl - .22) / .4, 0, 1) * .28 * np.sin(2 * np.pi * 5.4 * dl); rng = np.random.default_rng(len(txt)); P += np.convolve(rng.normal(0, 1, N + 40), np.ones(41) / 41, 'valid') * .35
    P[:] -= .5 * np.exp(-np.clip(tt - tt[int(max(0, dst[0]))], 0, 9) / .05)  # petite montée au départ
    F = np.where(vo & ~hors, hz(P), 0.); y = pw.synthesize(F, S.copy(order='C'), A.copy(order='C'), SR, FP); g = np.where(hors, 0, 1.); g[max(0, int(dst[-1]) - 40):int(dst[-1])] *= np.linspace(1, 0, min(40, int(dst[-1]))); y = y[:N * int(SR / NF)]; y *= np.interp(np.arange(len(y)) / SR * NF, np.arange(N), g); y /= np.sqrt(np.mean(y[np.abs(y) > 1e-4] ** 2)) + 1e-9
    return y * .1, av, [round((c - s) / 1) for c, s in zip(cible, at)], np.diff(at).tolist()

M_C = [[67, 67, 69, 67, 64], [65, 65, 67, 65, 60], [62, 64, 65, 67, 62], [64, 65, 64, 62, 60], [67, 67, 69, 67, 72], [72, 71, 69, 67, 69], [67, 65, 64, 62, 65], [64, 62, 60, 62, 60]]
M_R = [[72, 69, 72, 69, 65], [67, 64, 67, 72, 67], [71, 71, 69, 67, 74], [72, 71, 69, 71, 72], [72, 69, 72, 69, 65], [67, 64, 67, 72, 67], [67, 69, 71, 74, 71], [72, 67, 64, 62, 60]]
net = lambda s: re.sub(r'[^a-z0-9]+', '', unicodedata.normalize('NFD', s.lower().replace('œ', 'oe').replace('poucci', 'poutchi').replace('lyn', 'line')).encode('ascii', 'ignore').decode())
O = {}
def init(mod, w):
    tts(mod)
    for l in ('fr', 'ar'): O[l] = so.OfflineRecognizer.from_whisper(encoder=f'{w}/base-encoder.int8.onnx', decoder=f'{w}/base-decoder.int8.onnx', tokens=f'{w}/base-tokens.txt', language=l, num_threads=1)
def entend(y, l):
    b = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-ar', '16000', '-f', 'f32le', '-'], input=y.astype(np.float32).tobytes(), capture_output=True, check=True).stdout
    s = O[l].create_stream(); s.accept_waveform(16000, np.concatenate([np.zeros(6000, np.float32), np.frombuffer(b, np.float32), np.zeros(8000, np.float32)])); O[l].decode_stream(s); return s.result.text
def vers(p):
    txt, nts, qui, cache = p; f = f'{cache}/{hashlib.md5((repr((txt, nts, qui, QUI[qui], TON, BPM)) + ('Rouant' if 'Rou·en' in txt else '')).encode()).hexdigest()}.npz'
    if os.path.exists(f): d = np.load(f); return d['y'], float(d['q']), str(d['t'])
    best = None; clair = txt.replace('·', ''); ar = 'Khenchela' in clair
    for e in range(8):
        try: y = chante(txt, nts, qui, e)[0]
        except Exception as x: print('essai raté', clair, x); continue
        t = entend(y, 'ar' if ar else 'fr'); q = difflib.SequenceMatcher(None, 'خنشلة', re.sub('[^\u0621-\u064a]', '', t)).ratio() if ar else difflib.SequenceMatcher(None, net(clair), net(t)).ratio()
        if best is None or q > best[1]: best = (y, q, t)
        if q > .87: break
    np.savez_compressed(f, y=best[0].astype(np.float32), q=best[1], t=best[2]); return best
if __name__ == '__main__':
    mod, w, out, cache = sys.argv[1:]; os.makedirs(cache, exist_ok=True); src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../js/chansons.js')).read()
    bloc = lambda n: json.loads(re.search(r'export const ' + n + r' = (\{.*?\});?\n', src, re.S)[1]); C, R, F = bloc('COUPLETS'), bloc('REFRAINS'), bloc('FAMILLE')
    J = {}  # (couplet ou refrain) -> liste de (vers, notes, voix, volume)
    for k, v in C.items(): J['c' + k] = [[(l, M_C[i], 'A' if k.startswith('paris') else 'L', 1.)] for i, l in enumerate(v)]
    for k, v in R.items(): J['r' + k] = [[(l, M_R[i], 'L', 1.), (l, M_R[i], 'R', .24), (l, M_R[i], 'A', .16)] for i, l in enumerate(v)]
    U = sorted({(l, tuple(n), q) for b in J.values() for x in b for l, n, q, _ in x}); 
    with ProcessPoolExecutor(4, initializer=init, initargs=(mod, w)) as ex: D = dict(zip(U, ex.map(vers, [(l, list(n), q, cache) for l, n, q in U])))
    for u in U: print(f'{D[u][1]:.2f}', u[2], u[0].replace('·', ''), '->', D[u][2].strip())
    print('moyenne', np.mean([D[u][1] for u in U]))
    for cas, fam in F.items():
        S = J['c' + cas] + J['r' + fam] + (J['cparis2'] + J['rparis'] if cas == 'paris' else []); Y = np.zeros(int((len(S) * 4 * B + 1.5) * SR)); av = .34
        for i, x in enumerate(S):  # le premier temps de la mesure i tombe à av + i × 4 temps
            for l, n, q, vol in x: y = D[(l, tuple(n), q)][0]; o = int(i * 4 * B * SR) + (0); Y[o:o + len(y)] += y[:len(Y) - o] * vol
        m = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', 'highpass=f=110,equalizer=f=3200:t=q:w=1:g=2.5,acompressor=threshold=-20dB:ratio=2.5:attack=12:release=120,aecho=.9:.5:47|83:.16|.1,loudnorm=I=-15:TP=-1.5,aresample=32000', '-ac', '1', '-b:a', '64k', '-map_metadata', '-1', '-f', 'mp3', '-'], input=Y.astype(np.float32).tobytes(), capture_output=True, check=True).stdout
        json.dump({'debut': av, 'son': base64.b64encode(m).decode()}, open(f'{out}/chant-{cas}.json', 'w')); print(cas, len(m) // 1024, 'Ko')
