"""Enregistre les phrases du jeu avec Piper (voix fr_FR-siwis-medium et fr_FR-upmc-medium, publiées par k2-fsa/sherpa-onnx, étiquette tts-models).
Usage : python voix.py phrases.json dossier_des_modeles dossier_voix"""
import sys, json, base64, subprocess, wave, io, os
from concurrent.futures import ThreadPoolExecutor
from piper import PiperVoice, SynthesisConfig
phr, mod, out = sys.argv[1:4]
V = {k: PiperVoice.load(f'{mod}/vits-piper-{f}/{f}.onnx') for k, f in [('s', 'fr_FR-siwis-medium'), ('g', 'fr_FR-upmc-medium')]}
# voix, hauteur, lenteur
WHO = {'L': ('s', 1.07, 1.16), 'P': ('g', 1.2, 1.28), 'A': ('g', .93, 1.05), 'M': ('s', 1.2, 1.22), 'F': ('s', .92, 1.0)}
def h(s):
    x = 0x811c9dc5
    for c in map(ord, s): x = ((x ^ c) * 0x01000193) & 0xffffffff
    return format(x, 'x')
def one(p):
    who, key, txt = p; v, pit, slow = WHO[who]; b = io.BytesIO()
    with wave.open(b, 'wb') as w: V[v].synthesize_wav(txt, w, syn_config=SynthesisConfig(length_scale=slow, speaker_id=1 if v == 'g' else None))
    r = V[v].config.sample_rate
    a = subprocess.run(['ffmpeg', '-v', 'error', '-i', '-', '-af', f'asetrate={int(r*pit)},aresample=22050,highpass=f=90,silenceremove=start_periods=1:start_threshold=-58dB:start_silence=0.08,loudnorm=I=-16:TP=-1.5,aresample=22050', '-ac', '1', '-b:a', '40k', '-map_metadata', '-1', '-f', 'mp3', '-'], input=b.getvalue(), capture_output=True, check=True).stdout
    return h(who + '|' + key), base64.b64encode(a).decode()
L = json.load(open(phr))
with ThreadPoolExecutor(4) as ex: R = list(ex.map(one, L))
assert len({k for k, _ in R}) == len(L), 'collision'
n = 6
for i in range(n): json.dump(dict(R[i::n]), open(f'{out}/voix{i}.json', 'w'), separators=(',', ':'))
print(len(R), 'phrases', sum(os.path.getsize(f'{out}/voix{i}.json') for i in range(n)) // 1024, 'Ko')
