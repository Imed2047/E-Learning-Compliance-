"""Les voix de Rome et de l'île du savoir, avec Qwen3-TTS (licence Apache-2.0), sur processeur :
  python outils/voix-rome.py phrases.json <VoiceDesign> <Base> <références> voix <cache> <whisper-small sherpa-onnx>
Chaque voix est inventée à partir d'une description (aucune voix réelle n'est imitée) : une seule phrase de référence par personnage, dans <références>/<nom>.wav,
puis le modèle Base garde cette même voix pour toutes les phrases. Chaque prise est réécoutée par Whisper : on garde la plus claire. Chahine, lui, babille : on choisit par la hauteur et la durée."""
import base64, difflib, json, os, re, subprocess, sys, unicodedata
import numpy as np, soundfile as sf, torch, pyworld as pw, sherpa_onnx as so
phr, design, base, refs, out, cache, wh = sys.argv[1:8]; torch.set_num_threads(int(os.environ.get('FILS', 3)))
# Poucci garde sa voix des autres missions : ses phrases sont faites avec voix.py (lettre P), puis remplacées dans les paquets.
R = {  # nom : (description, phrase de référence)
    'lyn7': ("A 7-year-old French girl, bright high-pitched childlike voice, joyful, excited and playful, clear articulation, native French accent", "Regarde, Poutchi ! Il y a des petites traces de pas ! Viens vite, on va mener l'enquête ensemble !"),
    'poucci7': ("A cute funny cartoon puppy character, small high-pitched happy voice, very enthusiastic, clear articulation, native French accent", "Ouaf ! Je sens une piste ! Allez, suivez mon flair, on va résoudre cette énigme !"),
    'rosa2': ("A warm cheerful Italian woman in her forties, medium-low feminine voice, expressive, slight Italian accent when speaking French, generous and funny", "Bonjour les enfants ! Je suis très contente de vous voir ! Venez goûter mes glaces, elles sont délicieuses !"),
    'marco': ('', "Mamma mia ! Toutes les nuits, un lion rugit dans mon Colisée ! Je n'ose même plus entrer !"),
    'livia': ('', "Ciao tutti ! Aujourd'hui, c'est la grande course ! Vous êtes prêts ? Alors, en piste !"),
    'petit': ('', "Oui, c'est moi. Pardon ! Je ne voulais pas faire de bêtise. Je voulais juste avoir des amis."),
    'gros': ('', "Oh là là, bonjour ! Moi, je n'ai rien vu du tout ! Je faisais la sieste au soleil."),
    'chaton': ('', "Oui, c'est moi le lion ! Enfin, un tout petit lion. Je voulais juste avoir l'air fort !"),
    # l'île du savoir
    'corail': ("A 40-year-old French woman, adventurous ship captain, warm confident mature adult alto voice, medium-low pitch, clear articulation, native French accent, smiling", "Bonjour les enfants ! Montez à bord ! Aujourd'hui, nous partons tous à l'aventure !"),
    'barnabe': ("A kind old French grandfather, lighthouse keeper, warm soft low masculine voice, clear articulation, native French accent, smiling and gentle", "Bonjour les enfants ! Entrez, entrez ! Je vais vous raconter une belle histoire de marin."),
    'nina': ("A 25-year-old French woman, nature explorer, bright adult feminine voice, medium pitch, enthusiastic, clear articulation, native French accent", "Coucou les enfants ! Regardez comme cette forêt est belle ! Suivez-moi, on part en exploration !"),
}
QUI = {'L': 'lyn7', 'P': 'poucci7', 'ñ': 'rosa2', 'ô': 'marco', 'ï': 'livia', 'J': 'petit', 'ø': 'petit', 'O': 'petit', 'U': 'petit', 'T': 'chaton', 'K': 'gros', 'M': 'gros', 'R': 'gros', 'ë': 'corail', 'â': 'barnabe', 'ê': 'nina', 'ö': 'gros', 'o': 'chaton', 'Z': 'petit', 'C': 'petit'}
BB = "An 18-month-old baby toddler babbling, tiny very high-pitched infant voice, joyful, giggling"
# « Beguébegué » : la meilleure prise « Bégué, bégué ? » (n° 8) a ensuite servi de référence au modèle Base (graines 5 à 8) ; prises retenues : « Béguébégué ! » graine 7, « Bégué, bégué ? » graine 5
BEBE = {'Beguébegué !': ('Bégué, bégué !', BB), 'Beguébegué ?': ('Bégué, bégué ?', BB + ', curious, asking'), 'Papa !': ('Papa !', BB + ', calling out happily'), 'Maman !': ('Maman !', BB + ', calling out tenderly'), 'Bla bla bla bla !': ('Bla bla bla bla !', BB), 'Beguébegué, bla bla bla !': ('Bégué, bégué, bla bla bla !', BB), 'Hi hi hi ! Beguébegué !': ('Hi hi hi ! Bégué, bégué !', BB + ', very excited, laughing')}
HZ = {'corail': (170, 255), 'barnabe': (85, 165), 'nina': (195, 285)}  # une voix d'adulte : la hauteur compte autant que la clarté
def h(s):
    x = 0x811c9dc5
    for c in s: x = ((x ^ ord(c)) * 0x01000193) & 0xffffffff
    return format(x, 'x')
U = 'zéro un deux trois quatre cinq six sept huit neuf dix onze douze treize quatorze quinze seize'.split(); DIZ = ' dix vingt trente quarante cinquante soixante soixante quatre-vingt quatre-vingt'.split(' ')
def mot(n):  # les nombres entendus en chiffres, remis en lettres pour comparer
    if n >= 1000: return ('' if n < 2000 else mot(n // 1000) + ' ') + 'mille' + (' ' + mot(n % 1000) if n % 1000 else '')
    if n >= 100: return ('' if n < 200 else U[n // 100] + ' ') + 'cent' + (' ' + mot(n % 100) if n % 100 else '')
    if n < 17: return U[n]
    if n < 20: return 'dix ' + U[n - 10]
    if n == 80: return 'quatre vingts'
    d = n // 10; r = n - d * 10 + 10 if d in (7, 9) else n % 10; return DIZ[d] + ((' et ' if r in (1, 11) and d < 8 else ' ') + mot(r) if r else '')
def quand(m): h, q = int(m[1]), int(m[2] or 0); h, moins = (h % 12 + 1, 1) if q == 45 else (h, 0); return (' midi' if h == 12 else ' une heure' if h == 1 else f' {mot(h)} heures') + {15: ' et quart', 30: ' et demie', 45: ' moins le quart'}.get(q, '') + ' '
def net(s):
    s = re.sub(r'(\d+) ?h(?:eures?)? ?(15|30|45)?(?![a-z0-9])', quand, s.lower()); s = re.sub(r'(?<=[\d ])[x×*](?=[\d ])', ' fois ', s); s = re.sub(r'(?<=\d) (?=000)', '', s); s = re.sub(r'\d+', lambda m: f' {mot(int(m[0]))} ', s)
    return re.sub(r'[^a-z0-9]+', ' ', unicodedata.normalize('NFD', s.lower()).encode('ascii', 'ignore').decode()).strip()
colle = lambda s: re.sub('l[iy]n+e?', 'line', net(s).replace(' ', '')); proche = lambda a, b: difflib.SequenceMatcher(None, colle(a), colle(b)).ratio()
W = [f for f in os.listdir(wh)]; W = lambda k: next(f'{wh}/{f}' for f in sorted(os.listdir(wh)) if k in f and f.endswith('.onnx' if k != 'tokens' else '.txt'))
O = so.OfflineRecognizer.from_whisper(encoder=W('encoder'), decoder=W('decoder'), tokens=W('tokens'), language='fr', task='transcribe', num_threads=2)
def entend(a, r):  # du silence autour, sinon la fin est mal entendue
    s = O.create_stream(); s.accept_waveform(r, np.concatenate([np.zeros(int(r * .35)), a, np.zeros(int(r * 1.2))]).astype(np.float32)); O.decode_stream(s); return s.result.text.strip()
def haut(a, r): f, _ = pw.harvest(a.astype(float), r, f0_floor=70, f0_ceil=800); v = f[f > 0]; return float(np.median(v)) if len(v) > 5 else 0.
def rogne(a, r):
    e = np.sqrt(np.convolve(a ** 2, np.ones(r // 50) / (r // 50), 'same')); i = np.where(e > max(e) * .035)[0]; return a[max(0, i[0] - r // 25):i[-1] + r // 8]
M = {}
def modele(k):
    if k not in M: from qwen_tts import Qwen3TTSModel; M.clear(); M[k] = Qwen3TTSModel.from_pretrained(k, device_map='cpu', dtype=torch.bfloat16)
    return M[k]
def mp3(a, r): return subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(r), '-ac', '1', '-i', '-', '-af', 'highpass=f=70,loudnorm=I=-16:TP=-1.5,aresample=32000', '-ac', '1', '-b:a', '56k', '-map_metadata', '-1', '-f', 'mp3', '-'], input=a.astype(np.float32).tobytes(), capture_output=True, check=True).stdout
def garde(who, t, a, r, note): json.dump([h(who + '|' + t), base64.b64encode(mp3(a, r)).decode(), *note], open(f'{cache}/{h(who + "|" + t + str(R.get(QUI.get(who))))}.json', 'w'))
fait = lambda who, t: os.path.exists(f'{cache}/{h(who + "|" + t + str(R.get(QUI.get(who))))}.json')
os.makedirs(cache, exist_ok=True); P = json.load(open(phr)); L = [tuple(l) for v in P.values() for l in v]
for n, (d, t) in R.items():
    if not os.path.exists(f'{refs}/{n}.wav'):
        best = None
        for k in range(8 if n in HZ else 5): torch.manual_seed(40 + k); w, r = modele(design).generate_voice_design(text=t, language='French', instruct=d, max_new_tokens=150); a = np.asarray(w[0]); q = difflib.SequenceMatcher(None, net(t), net(entend(a, r))).ratio() - (n in HZ and not HZ[n][0] < haut(a, r) < HZ[n][1]) * .5; best = max(best or (0,), (q, k, a, r), key=lambda b: b[0]); print('réf', n, k, round(q, 2), round(haut(a, r)), flush=True)
        sf.write(f'{refs}/{n}.wav', best[2], best[3])
for who, t, _ in L:
    if who != 'chahine' or fait(who, t): continue
    best = None; txt, d = BEBE[t]
    for k in range(9):
        torch.manual_seed(100 + k); w, r = modele(design).generate_voice_design(text=txt, language='French', instruct=d, max_new_tokens=36); a = rogne(np.asarray(w[0]), r); s = entend(a, r); H = haut(a, r); D = len(a) / r; q = difflib.SequenceMatcher(None, net(txt).replace(' ', ''), net(s).replace(' ', '')).ratio(); n = q - (.5 if not 330 < H < 720 else 0) - (.3 if not .4 < D < 2.6 else 0); sf.write(f'{cache}/bb_{net(t).replace(" ", "")}{"q" if "?" in t else ""}{k}.wav', a, r); print('bébé', t, k, round(n, 2), round(H), round(D, 1), s, flush=True)
        if best is None or n > best[0]: best = (n, a, r, s)
    garde(who, t, best[1], best[2], [round(best[0], 2), best[3]])
voix = {}
for who, t, dit in sorted(L, key=lambda l: (l[0] not in 'ñôï', l[0])):
    if who == 'chahine' or fait(who, t): continue
    nom = QUI.get(who) or ('rosa2' if t[0] == 'C' else 'corail' if 'vacances' in t else 'barnabe' if 'chasse' in t else 'marco'); m = modele(base)
    if nom not in voix: a, r = sf.read(f'{refs}/{nom}.wav'); voix[nom] = m.create_voice_clone_prompt(ref_audio=(a, r), ref_text=R[nom][1]), haut(a, r)
    pr, H0 = voix[nom]; best = None; n = len(net(dit))
    for k in range(8):
        torch.manual_seed(11 + 31 * k); w, r = m.generate_voice_clone(text=dit, language='Italian' if re.match('Buongiorno|Magnifico|Bravissimo !$', dit) else 'French', voice_clone_prompt=pr, temperature=(.9, .7, .6, .5)[k % 4], max_new_tokens=int(26 + n * 1.5)); a = rogne(np.asarray(w[0]), r); s = entend(a, r); H = haut(a, r); D = len(a) / r; q = max(proche(dit, s), proche(t, s)); e = abs(12 * np.log2(max(H, 50) / H0)); v = q - max(0, e - 4) * .03 - (.3 if D > .9 + n * .13 or D < n * .035 else 0)
        if best is None or v > best[0]: best = (v, a, r, s, k, H)
        if v > (.95 if k < 4 else .9): break
    garde(who, t, best[1], best[2], [round(best[0], 2), best[3]]); print('OK' if best[0] > .9 else '??', who, round(best[0], 2), 'essai', best[4], round(best[5]), round(len(best[1]) / best[2], 1), 's |', t, '→', best[3], flush=True)
for pk, l in P.items():
    V = [json.load(open(f'{cache}/{h(w + "|" + t + str(R.get(QUI.get(w))))}.json')) for w, t, _ in l]; m = (len(V) + 1) // 2
    for i, x in enumerate((V[:m], V[m:])): json.dump({v[0]: v[1] for v in x}, open(f'{out}/{pk}{i}.json', 'w'))
print('FIN', len(L), flush=True)
