"""« Rouen » doit s'entendre « Rouan », jamais « Rouenne » ni « Roue ». À lancer avant voix.py, avec les mêmes arguments (Whisper obligatoire) :
chaque phrase qui contient ce nom est dite plusieurs fois ; on retrouve le mot dans le son, on le réécoute seul, on mesure sa fin (« an » contre « ane »),
et la meilleure prise va dans le cache, où voix.py la reprend."""
import json, os, re, base64, difflib
from concurrent.futures import ProcessPoolExecutor
import numpy as np, pyworld as pw, voix as X
AN, NN = ["C'est très grand.", "C'est un éléphant.", "Il est content.", "C'est son enfant."], ["C'est une banane.", "C'est une cabane.", "Il est en panne.", "C'est une liane."]
BON = re.compile(r'roue(n|m)|rou?(h|w)?an|rou?(h|w)?on|roan'); REF = {}
def syn(t, sid, sp, n=14):
    g = X.so.GenerationConfig(); g.sid = sid; g.speed = sp; g.num_steps = n; g.extra = {'lang': 'fr'}; s = X.T.generate(t, g); return np.array(s.samples, np.float32), s.sample_rate
def queue(a, r):
    a = a[-int(.42 * r):].astype(float); f0, t0 = pw.harvest(a, r); v = pw.code_spectral_envelope(pw.cheaptrick(a, f0, t0, r), r, 24)[f0 > 0][-36:]
    return np.stack([x.mean(0) for x in np.array_split(v, 3)])[:, 1:] if len(v) > 5 else None
def nasal(a, r, sid):
    if sid not in REF: A, N = [[queue(X.rogne(*syn(t, sid, 1.)), r) for t in L] for L in (AN, NN)]; REF[sid] = A, N, np.std(np.concatenate(A + N), 0) + 1e-6
    A, N, W = REF[sid]; q = queue(a, r); d = lambda B: np.mean(sorted(np.sqrt((((q - b) / W) ** 2).mean()) for b in B)[:3]); return 0 if q is None else float(d(N) / d(A))
def mots(a, r): return X.net(X.entend(X.O, a, r))
def morceaux(txt):
    """Coupe juste après la phrase qui finit par le nom : dit en fin de phrase, il est net."""
    return [m.strip() for m in re.split(r'(?<=Rouan)(\s*[.!?:]+)\s*', txt) if m.strip()] if re.search(r'Rouan\s*[.!?:]', txt) else [txt]
def dit(txt, sid, sp):
    """La meilleure prise : phrase bien comprise et, si elle porte le nom, fin en « an »."""
    nom = bool(re.search(r'Rouan\s*[.!?:]*$', txt)); best = None
    for e in range(26 if 'Rouan' in txt else 9):
        a, r = syn(txt.replace('Rouan', ['Rouan', 'Rouan', 'Rouant'][e % 3]), sid, sp * (1 - .012 * (e % 9)), 14 + e % 5); a = X.rogne(a, r); t = X.entend(X.O, a, r); q = difflib.SequenceMatcher(None, X.net(txt).replace('rouan', 'rouen'), X.net(t)).ratio(); ok = int('Rouan' not in txt or bool(BON.search(X.net(t).replace(' ', '')))); na = nasal(a, r, sid) if nom else 1.6; seul = mots(a[-int(.75 * r):], r) if nom else ''; ok += int(not nom or bool(BON.search(seul.replace(' ', ''))) and not re.search('nn', seul))
        if len(X.net(t)) > len(X.net(txt)) + 6: ok -= 1  # mot répété
        s = 2 * ok + 1.5 * min(na, 1.5) + 4 * q
        if best is None or s > best[0]: best = (s, a, r, t, ok, round(na, 2), seul, round(q, 2))
        if ok == 2 and na > 1.25 and q > .94: break
    return best
def prise(p):
    who, key, txt = p; v, pit, vit = X.WHO[who]; f = f'{X.cache}/{X.h(who + "|" + key + "|" + txt + repr(X.WHO[who]))}.json'
    m = morceaux(txt); P = []
    for x in m:
        if P and re.fullmatch(r'[.!?:]+', x): P[-1] += (' ' if x != '.' else '') + x
        else: P.append(x)
    R = [dit(x, v, vit / pit * .97) for x in P]; r = R[0][2]; out = []
    for b in R: out += [b[1] * (.09 / (np.sqrt(np.mean(b[1] ** 2)) + 1e-6)), np.zeros(int(.3 * r), np.float32)]
    a = np.concatenate(out[:-1]); mp3 = X.ff(a, r, '-af', f'asetrate={int(r * pit)},aresample=44100,highpass=f=70,loudnorm=I=-16:TP=-1.5,aresample=32000', '-ac', '1', '-b:a', '56k', '-map_metadata', '-1', '-f', 'mp3')
    json.dump([X.h(who + '|' + key), base64.b64encode(mp3).decode(), min(b[7] for b in R), ' / '.join(b[3].strip() for b in R)], open(f, 'w')); return key, who, [(b[4], b[5], b[6], b[7], b[3].strip()) for b in R]
if __name__ == '__main__':
    os.makedirs(X.cache, exist_ok=True); L = list({tuple(p) for l in json.load(open(X.phr)).values() for p in l if 'Rouan' in p[2]})
    with ProcessPoolExecutor(4, initializer=X.init) as ex:
        for k, w, R in ex.map(prise, L): print('#', w, k[:60], *('\n     ' + str(x) for x in R), flush=True)
