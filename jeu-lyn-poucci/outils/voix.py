"""Enregistre les phrases du jeu avec Supertonic 3 (sherpa-onnx-supertonic-3-tts-int8, publié par k2-fsa/sherpa-onnx, étiquette tts-models).
Usage : python voix.py phrases.json dossier_supertonic dossier_voix dossier_cache [dossier_whisper]
Avec Whisper, chaque phrase est réécoutée et refaite (trois essais au plus) si elle est mal comprise. Le cache permet de reprendre."""
import sys, json, base64, subprocess, os, re, unicodedata, difflib
from concurrent.futures import ProcessPoolExecutor
import numpy as np, sherpa_onnx as so
phr, mod, out, cache, *w = sys.argv[1:]
# voix (0-4 femmes, 5-9 hommes), hauteur, vitesse. Peu de changement de hauteur : c'est ce qui sonne robot.
WHO = {'L': (0, 1.13, .97), 'P': (5, 1.1, .97), 'A': (9, 1.0, 1.0), 'M': (3, 1.1, 1.0), 'F': (1, .94, 1.0),
       'N': (1, 1.1, .92), 'W': (3, 1.0, 1.0), 'B': (6, .97, 1.0), 'C': (7, 1.06, .97), 'O': (2, 1.1, .95), 'Q': (2, .97, .85), 'S': (9, .95, .97),
       'R': (1, 1.0, 1.04), 'H': (8, 1.0, .97), 'Z': (3, 1.13, 1.02), 'G': (7, 1.14, 1.0), 'V': (7, 1.0, .95), 'K': (6, 1.12, 1.06), 'T': (8, .96, .9),
       'Y': (1, 1.16, 1.0), 'E': (3, .98, .97), 'I': (8, 1.0, .98), 'U': (3, 1.15, .98), 'J': (2, .94, .8), 'D': (8, 1.13, .97), 'X': (9, 1.13, 1.0),
       # missions « sorties » : fourmi, gardien, bébé dinosaure, garde forestière, champignon, plongeuse, pieuvre, astronaute, extraterrestre
       'f': (3, 1.16, 1.05), 'g': (6, .95, .95), 'r': (7, 1.16, .97), 'v': (2, 1.0, .98), 'c': (5, 1.15, .95), 'm': (3, 1.03, 1.0), 'o': (2, 1.08, .97), 's': (1, .98, 1.0), 'z': (9, 1.17, 1.02),
       # Rouen : Sara, Riyad, Samy, gardien, peintre, capitaine, forain, guide, vache, goéland, petit dragon
       'b': (4, 1.13, 1.03), 'i': (3, 1.18, 1.02), 'j': (6, 1.02, 1.0), 'd': (8, .95, .95), 'q': (1, 1.0, 1.0), 'u': (3, .96, .98), 'ü': (9, .96, 1.0), 'ä': (4, .98, .96), 'w': (2, .92, .88), 'ö': (6, 1.14, 1.05), 'x': (5, 1.18, .98),
       # Khenchela : gardien des bains, fennec, tisserande, cigogne, berger, porc-épic, archéologue, lionceau
       'a': (8, .97, .94), 'e': (5, 1.16, 1.03), 't': (2, .95, .9), 'k': (3, 1.08, 1.02), 'h': (6, 1.0, 1.0), 'p': (7, 1.12, .98), 'n': (4, 1.04, 1.0), 'l': (9, 1.15, .95), 'y': (2, 1.15, 1.0)}
def h(s):
    x = 0x811c9dc5
    for c in map(ord, s): x = ((x ^ c) * 0x01000193) & 0xffffffff
    return format(x, 'x')
T = O = R = None
def init():
    global T, O, R
    c = so.OfflineTtsConfig(); s = c.model.supertonic
    for k in ('duration_predictor', 'text_encoder', 'vector_estimator', 'vocoder'): setattr(s, k, f'{mod}/{k}.int8.onnx')
    s.tts_json, s.unicode_indexer, s.voice_style = f'{mod}/tts.json', f'{mod}/unicode_indexer.bin', f'{mod}/voice.bin'; c.model.num_threads = 1; T = so.OfflineTts(c)
    if w: O = so.OfflineRecognizer.from_whisper(encoder=f'{w[0]}/base-encoder.int8.onnx', decoder=f'{w[0]}/base-decoder.int8.onnx', tokens=f'{w[0]}/base-tokens.txt', language='fr', num_threads=1)
    if w: R = so.OfflineRecognizer.from_whisper(encoder=f'{w[0]}/base-encoder.int8.onnx', decoder=f'{w[0]}/base-decoder.int8.onnx', tokens=f'{w[0]}/base-tokens.txt', language='ar', num_threads=1)
net = lambda s: re.sub(r'[^a-z0-9]+', ' ', unicodedata.normalize('NFD', s.lower().replace('œ', 'oe')).encode('ascii', 'ignore').decode()).strip()
def ff(a, r, *o): return subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(r), '-ac', '1', '-i', '-', *o, '-'], input=a.tobytes(), capture_output=True, check=True).stdout
def entend(r, a, sr):
    z = r.create_stream(); b = np.frombuffer(ff(a, sr, '-ar', '16000', '-f', 'f32le'), np.float32); m = np.zeros(8000, np.float32); z.accept_waveform(16000, np.concatenate([m, b, m])); r.decode_stream(z); return z.result.text
def rogne(a, sr):  # enlève les silences du bord, sans couper le souffle du « kh »
    n = sr // 100; e = np.array([np.sqrt(np.mean(a[i:i + n] ** 2)) for i in range(0, len(a) - n, n)]); k = np.where(e > e.max() * .012)[0]; a = a[max(0, k[0] - 3) * n:(k[-1] + 4) * n].copy(); f = sr // 125; a[:f] *= np.linspace(0, 1, f); a[-f:] *= np.linspace(1, 0, f); return a
def dire(txt, gen):
    """Texte français ; les mots entre accolades sont dits en arabe par la même voix, puis raccordés."""
    if '{' not in txt: s = T.generate(txt, gen('fr')); return np.array(s.samples, np.float32), s.sample_rate, 1
    P = [x for x in re.split(r'(\{[^}]*\})', txt) if x.strip()]; out = []; bon = 1; sr = 44100
    for i, x in enumerate(P):
        if x[0] == '{':
            mot = x[1:-1]; fin = P[i + 1].strip()[:1] if i + 1 < len(P) else '.'; best = None
            for k in range(6):
                s = T.generate(mot + (fin if fin in '.!?' else ''), gen('ar', k)); a = rogne(np.array(s.samples, np.float32), s.sample_rate); t = re.sub(r'[^\u0621-\u064a]', '', entend(R, a, s.sample_rate)) if R else mot; q = difflib.SequenceMatcher(None, mot, t).ratio() - .6 * (t[:1] != mot[0])
                if best is None or q > best[0]: best = (q, a, t)
                if q > .85: break
            bon = min(bon, best[0]); out.append(best[1] * (.09 / (np.sqrt(np.mean(best[1] ** 2)) + 1e-6))); sr = s.sample_rate
        else:
            m = re.match(r'^\s*([.,!?:;]*)\s*(.*)$', x, re.S); out.append(np.zeros(int(sr * (.28 if set(m[1]) & set('.!?') else .13 if m[1] else .015)), np.float32))
            if m[2].strip(): s = T.generate(m[2].strip(), gen('fr')); a = rogne(np.array(s.samples, np.float32), s.sample_rate); out += [a * (.09 / (np.sqrt(np.mean(a ** 2)) + 1e-6)), np.zeros(int(sr * .015), np.float32)]
    return np.concatenate(out), sr, bon
def one(p):
    who, key, txt = p; v, pit, vit = WHO[who]; f = f'{cache}/{h(who + "|" + key + "|" + txt + repr(WHO[who]))}.json'
    if os.path.exists(f): return json.load(open(f))
    best = None
    for essai in range(3):
        def gen(lang, k=0): g = so.GenerationConfig(); g.sid = v; g.speed = vit / pit * (1 - .04 * (essai + k * .7)); g.num_steps = 14 + essai + k; g.extra = {'lang': lang}; return g
        a, sr, bon = dire(txt, gen); q = 1.; t = ''
        if O: t = entend(O, a, sr); q = max(difflib.SequenceMatcher(None, net(x), net(t)).ratio() for x in (txt, key)) if len(txt) > 8 or '{' not in txt else bon; q = min(q, bon + .1); t += f' [arabe {bon:.2f}]' if '{' in txt else ''
        if not best or q > best[0]: best = (q, a, sr, t)
        if q > .8: break
    q, a, r, dit = best
    mp3 = ff(a, r, '-af', f'asetrate={int(r * pit)},aresample=44100,highpass=f=70,silenceremove=start_periods=1:start_threshold=-55dB:start_silence=0.06,loudnorm=I=-16:TP=-1.5,aresample=32000', '-ac', '1', '-b:a', '56k', '-map_metadata', '-1', '-f', 'mp3')
    o = [h(who + '|' + key), base64.b64encode(mp3).decode(), round(q, 2), dit]; json.dump(o, open(f, 'w')); return o
if __name__ == '__main__':
    os.makedirs(cache, exist_ok=True); D = json.load(open(phr)); D = {'voix': D} if isinstance(D, list) else D  # une liste : Paris ; un dictionnaire : un paquet par enquête
    with ProcessPoolExecutor(4, initializer=init) as ex:
        for nom, L in D.items():
            R = list(ex.map(one, L)); assert len({x[0] for x in R}) == len(L), 'collision'; n = 6 if nom == 'voix' else 2
            for i in range(n): json.dump({x[0]: x[1] for x in R[i::n]}, open(f'{out}/{nom}{i}.json', 'w'), separators=(',', ':'))
            print(nom, len(R), 'phrases', sum(os.path.getsize(f'{out}/{nom}{i}.json') for i in range(n)) // 1024, 'Ko, clarté', round(sum(x[2] for x in R) / len(R), 3), flush=True)
            for x, p in sorted(zip(R, L), key=lambda z: z[0][2])[:12]: print('  ', x[2], p[0], p[1][:70], '|', x[3][:70], flush=True)
