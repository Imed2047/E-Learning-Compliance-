"""Enregistre les phrases du jeu avec Piper (voix fr_FR-siwis-medium et fr_FR-upmc-medium, publiées par k2-fsa/sherpa-onnx, étiquette tts-models).
Usage : python voix.py phrases.json dossier_des_modeles dossier_voix"""
import sys, json, base64, subprocess, wave, io, os
from concurrent.futures import ThreadPoolExecutor
from piper import PiperVoice, SynthesisConfig
phr, mod, out = sys.argv[1:4]
V = {k: PiperVoice.load(f'{mod}/vits-piper-{f}/{f}.onnx') for k, f in [('s', 'fr_FR-siwis-medium'), ('g', 'fr_FR-upmc-medium')]}
V['j'] = V['g']  # même modèle, seconde voix
# voix, hauteur et timbre, lenteur, hauteur seule (timbre gardé). Lyn est une fille de sept ans : environ 280 Hz
WHO = {'L': ('s', 1.16, 1.42, 1.12), 'P': ('g', 1.2, 1.28), 'A': ('g', .93, 1.05), 'M': ('s', 1.2, 1.22), 'F': ('s', .92, 1.0),
       'N': ('s', 1.24, 1.32), 'W': ('j', 1.0, 1.05), 'B': ('g', .88, 1.05), 'C': ('g', 1.08, 1.2), 'O': ('j', 1.12, 1.25), 'Q': ('j', 1.2, 1.5), 'S': ('g', .84, 1.12),
       'R': ('j', 1.06, 1.05), 'H': ('g', .97, 1.15), 'Z': ('s', 1.28, 1.2), 'G': ('g', 1.14, 1.12), 'V': ('g', 1.02, 1.25), 'K': ('j', 1.25, 1.15), 'T': ('g', 1.05, 1.3)}
def h(s):
    x = 0x811c9dc5
    for c in map(ord, s): x = ((x ^ c) * 0x01000193) & 0xffffffff
    return format(x, 'x')
def one(p):
    who, key, txt = p; v, pit, slow, *haut = WHO[who]; b = io.BytesIO()
    with wave.open(b, 'wb') as w: V[v].synthesize_wav(txt, w, syn_config=SynthesisConfig(length_scale=slow, speaker_id={'g': 1, 'j': 0}.get(v)))
    r = V[v].config.sample_rate
    a = subprocess.run(['ffmpeg', '-v', 'error', '-i', '-', '-af', f'asetrate={int(r*pit)},aresample=22050,{f"rubberband=pitch={haut[0]}:formant=preserved:pitchq=quality," if haut else ""}highpass=f=90,silenceremove=start_periods=1:start_threshold=-58dB:start_silence=0.08,loudnorm=I=-16:TP=-1.5,aresample=22050', '-ac', '1', '-b:a', '40k', '-map_metadata', '-1', '-f', 'mp3', '-'], input=b.getvalue(), capture_output=True, check=True).stdout
    return h(who + '|' + key), base64.b64encode(a).decode()
D = json.load(open(phr))
D = {'voix': D} if isinstance(D, list) else D  # une liste : Paris ; un dictionnaire : un paquet par enquête
with ThreadPoolExecutor(4) as ex:
    for nom, L in D.items():
        R = list(ex.map(one, L)); assert len({k for k, _ in R}) == len(L), 'collision'
        n = 6 if nom == 'voix' else 2
        for i in range(n): json.dump(dict(R[i::n]), open(f'{out}/{nom}{i}.json', 'w'), separators=(',', ':'))
        print(nom, len(R), 'phrases', sum(os.path.getsize(f'{out}/{nom}{i}.json') for i in range(n)) // 1024, 'Ko')
