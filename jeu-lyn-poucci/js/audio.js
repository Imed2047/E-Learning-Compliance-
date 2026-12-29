// Toute la musique et les bruitages sont synthétisés en direct. La chanson d'Anatole est une composition originale.
let ac, master, music, rev, sfxG, on = true, timer, bar = 0, next = 0, layers = 1, singing = null;
const f = n => 440 * 2 ** ((n - 69) / 12), BPM = 116, BEAT = 60 / BPM, B = BEAT;
export function init() {
  if (ac) return ac.resume(); const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = new A(); master = ac.createGain(); master.gain.value = on ? .85 : 0; const cp = ac.createDynamicsCompressor(); master.connect(cp).connect(ac.destination);
  music = ac.createGain(); music.gain.value = .42; music.connect(master); sfxG = ac.createGain(); sfxG.gain.value = .75; sfxG.connect(master); rev = ac.createConvolver(); const n = ac.sampleRate * 1.8, b = ac.createBuffer(2, n, ac.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3; } rev.buffer = b; const rg = ac.createGain(); rg.gain.value = .16; rev.connect(rg).connect(master); music.connect(rev); sfxG.connect(rev);
  next = ac.currentTime + .1; timer = setInterval(tick, 60); city();
}
export const setOn = v => { on = v; if (master) master.gain.setTargetAtTime(v ? .85 : 0, ac.currentTime, .05); };
export const setLayers = n => layers = n; export const pause = () => ac?.suspend(); export const resume = () => ac?.resume();
export const duck = v => { level = v; music?.gain.setTargetAtTime(v, ac.currentTime, .15); };
function tone(n, t, d, v, type = 'triangle', out = music, a = .01, o = {}) { const g = ac.createGain(), s = ac.createOscillator(); s.type = type; s.frequency.value = f(n); if (o.slide) s.frequency.exponentialRampToValueAtTime(f(o.slide), t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.setTargetAtTime(o.sus ?? 0, t + a, d * .45); g.gain.setTargetAtTime(0, t + d, .05); let e = s; if (o.lp) { const F = ac.createBiquadFilter(); F.type = 'lowpass'; F.frequency.value = o.lp; s.connect(F); e = F; } e.connect(g).connect(out); s.start(t); s.stop(t + d + .4); return s; }
const accordion = (n, t, d, v) => { for (const c of [-.07, .07]) tone(n + c, t, d, v * .5, 'sawtooth', music, .04, { lp: 1900, sus: v * .4 }); };
const noise = (t, d, v, hp, out = music) => { const b = ac.createBuffer(1, ac.sampleRate * d, ac.sampleRate), x = b.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / x.length) ** 2; const s = ac.createBufferSource(), g = ac.createGain(), F = ac.createBiquadFilter(); s.buffer = b; F.type = 'highpass'; F.frequency.value = hp; g.gain.value = v; s.connect(F).connect(g).connect(out); s.start(t); };
function city() { const n = ac.sampleRate * 4, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); let l = 0; for (let i = 0; i < n; i++) d[i] = (l = l * .985 + (Math.random() * 2 - 1) * .015) * 4; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.loop = true; g.gain.value = .05; s.connect(g).connect(master); s.start(); }

const CH = { C: [48, 60, 64, 67], G: [43, 59, 62, 67], F: [41, 60, 65, 69], A: [45, 60, 64, 69], D: [50, 57, 62, 65] };
// Une ligne = une mesure : [accord, notes]
const V1 = [['C', [67, 67, 69, 67, 64]], ['F', [65, 65, 67, 65, 60]], ['G', [62, 64, 65, 67, 62]], ['C', [64, 65, 64, 62, 60]], ['C', [67, 67, 69, 67, 72]], ['F', [72, 71, 69, 67, 69]], ['G', [67, 65, 64, 62, 65]], ['C', [64, 62, 60, 62, 60]]];
const RF = [['F', [72, 69, 72, 69, 65]], ['C', [67, 64, 67, 72, 67]], ['G', [71, 71, 69, 67, 74]], ['C', [72, 71, 69, 71, 72]], ['F', [72, 69, 72, 69, 65]], ['C', [67, 64, 67, 72, 67]], ['G', [67, 69, 71, 74, 71]], ['C', [72, 67, 64, 62, 60]]];
function backing(ch, t, lv, B = BEAT, ton = 0) { const c = CH[ch].map(n => n + ton); tone(c[0], t, B * .9, .34, 'triangle'); tone(c[0] + (ch === 'F' ? 12 : 7) - (ch === 'F' ? 0 : 12) + 0, t + 2 * B, B * .9, .28, 'triangle'); if (lv > 1) for (const k of [1, 3]) for (const n of c.slice(1)) accordion(n, t + k * B, B * .42, .07); if (lv > 3) for (let i = 0; i < 4; i++) { noise(t + i * B, .05, .1, 6000); if (i % 2) noise(t + i * B, .12, .16, 1500); } if (lv > 5) for (let i = 0; i < 8; i++) tone(c[1 + i % 3] + 24, t + i * B / 2, .12, .035, 'sine'); }
// La danse de Rome (air original, sans paroles) : Chahine y répond « beguébegué »
const ROMA = [['A', [69, 72, 76, 72, 74]], ['A', [72, 71, 69, 71, 72]], ['D', [74, 77, 74, 72, 74]], ['A', [76, 72, 69, 72, 69]], ['G', [71, 74, 71, 67, 71]], ['C', [72, 76, 72, 67, 72]], ['G', [74, 72, 71, 69, 71]], ['A', [69, 64, 69, 71, 69]], ['F', [77, 76, 74, 72, 77]], ['C', [76, 74, 72, 67, 76]], ['G', [74, 72, 71, 67, 74]], ['A', [72, 71, 69, 64, 72]], ['F', [69, 72, 77, 76, 74]], ['C', [72, 76, 79, 76, 72]], ['G', [71, 74, 71, 72, 74]], ['A', [76, 72, 71, 64, 69]]];
const RY = [0, .5, 1, 1.5, 2];
function tick() {
  if (!ac || ac.state !== 'running') return; if (next < ac.currentTime - 1) next = ac.currentTime + .05;
  while (next < ac.currentTime + .3) {
    if (singing) { // l'orchestre suit la voix enregistrée, mesure par mesure
      const S = singing, l = S.lines[S.i], b = 60 / S.bpm; if (l === undefined) { singing = null; setTimeout(S.done, 900); next += BEAT * 4; continue; }
      const t = S.t0 + S.i * 4 * b, m = (S.air || [...V1, ...RF])[S.i % 16]; backing(m[0], t, 7, b, S.ton); m[1].forEach((n, i) => { if (S.voix) tone(n + 12 + S.ton, t + RY[i] * b, .3, .045, 'sine'); else accordion(n + S.ton, t + RY[i] * b, b * (i === 4 ? 1.5 : .45), .16); }); const id = setTimeout(() => singing === S && S.line(l), (t - ac.currentTime) * 1000); S.i++; next = t + 4 * b; continue;
    } else if (!mute) { const T = [...V1, ...RF], l = T[bar++ % T.length]; backing(l[0], next, layers); if (layers > 2) l[1].forEach((n, i) => { if (layers > 4) accordion(n, next + RY[i] * B, B * (i === 4 ? 1.5 : .45), .1); else tone(n + 12, next + RY[i] * B, .5, .1, 'sine'); }); }
    next += B * 4;
  }
}
// ---- Voix enregistrées ----
let vg, vs = null, vid = 0; const VOIX = {}; export let voices = Promise.resolve(); export const loadVoices = files => voices = Promise.all(files.map(f => fetch(`voix/${f}.json`).then(r => r.json()).then(o => Object.assign(VOIX, o)).catch(() => { })));
let an = null; const anB = new Uint8Array(256); export const talking = () => !!vs; export function mouthLevel() { if (!vs || !an) return 0; an.getByteTimeDomainData(anB); let s = 0; for (const v of anB) s += (v - 128) ** 2; return Math.min(1, Math.sqrt(s / 256) / 26); }
const hash = s => { let x = 0x811c9dc5; for (const c of s) x = Math.imul(x ^ c.codePointAt(0), 0x01000193) >>> 0; return x.toString(16); };
export const hasVoice = (who, t) => !!VOIX[hash(who + '|' + t)];
export function hush() { vid++; if (vs) { try { vs.stop(); } catch { } vs = null; } music?.gain.setTargetAtTime(level, ac.currentTime, .3); }
export async function talk(who, t, chante) { // joue la phrase et attend sa fin ; false si elle n'est pas disponible
  const my = ++vid; if (vs) { try { vs.stop(); } catch { } vs = null; } await voices; const b = VOIX[hash(who + '|' + t)]; if (!b || !ac) return false; if (my !== vid) return true;
  const bin = atob(b), raw = new Uint8Array(bin.length); for (let i = 0; i < raw.length; i++) raw[i] = bin.charCodeAt(i); let buf; try { buf = await new Promise((ok, no) => { const p = ac.decodeAudioData(raw.buffer, ok, no); p?.catch?.(no); }); } catch { return false; } if (my !== vid) return true;
  if (!vg) { vg = ac.createGain(); vg.gain.value = 1.15; vg.connect(ac.destination); an = ac.createAnalyser(); an.fftSize = 256; vg.connect(an); } const s = vs = ac.createBufferSource(); s.buffer = buf; s.connect(vg); if (!chante) music.gain.setTargetAtTime(Math.min(level, .1), ac.currentTime, .08); s.start(ac.currentTime + (who === 'P' ? .32 : .05));
  await Promise.race([new Promise(r => s.onended = r), new Promise(r => setTimeout(r, buf.duration * 1000 + 1500))]); if (vs === s) { vs = null; music.gain.setTargetAtTime(level, ac.currentTime, .3); } return true;
}
let level = .42, mute = false; export const quiet = v => mute = v;
// La chanson de fin : de vraies paroles, chantées (voix/chant-*.json, faits par outils/chant.py). Sans le fichier, l'accordéon joue l'air seul.
export async function sing(cas, lines, { TON, BPM: bpm }, line, voix = true) { // voix = false : la danse de Rome, à l'accordéon
  if (!ac) return; let buf = null, D; if (voix) try { D = await (await fetch(`voix/chant-${cas}.json`)).json(); const b = atob(D.son), raw = new Uint8Array(b.length); for (let i = 0; i < raw.length; i++) raw[i] = b.charCodeAt(i); buf = await new Promise((ok, no) => ac.decodeAudioData(raw.buffer, ok, no)); } catch (e) { console.warn('chanson sans voix', e); }
  return new Promise(done => { const t0 = ac.currentTime + .7; let src = null; if (buf) { src = ac.createBufferSource(); const g = ac.createGain(); g.gain.value = .95; src.buffer = buf; src.connect(g).connect(master); g.connect(rev); src.start(t0 - D.debut); chanteur = g; } next = t0; singing = { lines, i: 0, t0, bpm, ton: TON, voix: !!buf, air: voix ? null : ROMA, line, src, done }; duck(buf ? .34 : .7); });
}
export const stopSong = () => { const s = singing; singing = null; try { chanteur?.gain.setTargetAtTime(0, ac.currentTime, .05); } catch { } chanteur = null; s?.done(); }; let chanteur = null;
export const cloche = n => ac && [[0, 1], [12, .5], [19.1, .28], [24, .2], [28.2, .1]].forEach(([d, v]) => tone(n + d, ac.currentTime, 1.9 / (1 + d * .05), .26 * v, 'sine', sfxG));
export const sfx = {
  step: h => ac && noise(ac.currentTime, .06, h ? .1 : .13, h ? 900 : 1800, sfxG), clue: () => ac && [76, 81, 88].forEach((n, i) => tone(n, ac.currentTime + i * .08, .35, .2, 'sine', sfxG)), ok: () => ac && [72, 76, 79, 84].forEach((n, i) => tone(n, ac.currentTime + i * .09, .4, .22, 'triangle', sfxG)), no: () => ac && [60, 57].forEach((n, i) => tone(n, ac.currentTime + i * .14, .22, .2, 'triangle', sfxG)),
  win: () => ac && [67, 72, 76, 79, 76, 79, 84].forEach((n, i) => { tone(n, ac.currentTime + i * .11, .6, .24, 'triangle', sfxG); tone(n + 12, ac.currentTime + i * .11, .5, .08, 'sine', sfxG); }), tap: () => ac && tone(84, ac.currentTime, .07, .12, 'sine', sfxG), note: i => ac && (tone([60, 64, 67, 72][i], ac.currentTime, .6, .32, 'triangle', sfxG), tone([72, 76, 79, 84][i], ac.currentTime, .5, .12, 'sine', sfxG)),
  bark: () => ac && [0, .17].forEach(d => { tone(68, ac.currentTime + d, .1, .3, 'sawtooth', sfxG, .008, { slide: 54, lp: 1500 }); noise(ac.currentTime + d, .05, .09, 900, sfxG); }), bell: () => ac && [55, 67, 71.2, 74, 79.3].forEach((n, i) => tone(n, ac.currentTime, 2.6 / (1 + i * .3), .2 / (1 + i * .5), 'sine', sfxG)), wings: () => ac && [0, .07, .14, .21].forEach(d => noise(ac.currentTime + d, .06, .12, 700, sfxG)), boom: () => { if (!ac) return; tone(40, ac.currentTime, .5, .35, 'sine', sfxG, .005, { slide: 26 }); noise(ac.currentTime + .05, .7, .1, 1200, sfxG); }, train: () => { if (!ac) return; const t = ac.currentTime; for (const d of [0, .5]) for (const n of [69, 73, 76]) tone(n, t + d, d ? .7 : .28, .1, 'sawtooth', sfxG, .03, { lp: 1500, sus: .07 }); for (let i = 0; i < 8; i++) noise(t + 1.3 + i * .19, .09, i % 2 ? .12 : .2, 500, sfxG); }, coin: () => ac && [0, .28, .5].forEach(d => { tone(58, ac.currentTime + d, .16, .32, 'sawtooth', sfxG, .012, { slide: 53, lp: 1900 }); tone(65, ac.currentTime + d, .14, .12, 'square', sfxG, .012, { slide: 61, lp: 2400 }); }), hou: () => ac && [[0, .28], [.5, .18], [.75, .75]].forEach(([d, l]) => { tone(63, ac.currentTime + d, l, .42, 'sine', sfxG, .07, { slide: 61, sus: .3 }); tone(75, ac.currentTime + d, l, .07, 'triangle', sfxG, .07, { slide: 73, sus: .04 }); }),
  whoosh: () => ac && tone(50, ac.currentTime, .7, .12, 'sine', sfxG, .2, { slide: 76 }),
};
