// Matières : pierre de taille, zinc, pavés, feuillages… toutes dessinées par le code.
import * as THREE from 'three';
import { cv, tex, grain, blotch, relief, rng, mat } from './kit.js';

export const night = { value: 0 }; // 0 = jour, 1 = nuit : partagé par toutes les lumières
export const emissives = [];       // [matériau, intensité la nuit]

function facade(seed) {
  const W = 1024, H = 1024, bay = W / 4, floors = [0, 190, 340, 500, 655, 800, 930, 1024].map(v => H - v), r = rng(seed);
  const bump = cv(W, H, g => { g.fillStyle = '#999'; g.fillRect(0, 0, W, H); }), glow = cv(W, H, g => { g.fillStyle = '#000'; g.fillRect(0, 0, W, H); });
  const B = bump.getContext('2d'), E = glow.getContext('2d');
  const col = cv(W, H, g => {
    g.fillStyle = '#d9c9a8'; g.fillRect(0, 0, W, H); blotch(g, W, H, 60, 'rgba(120,95,60,.10)', 40, 170, seed); blotch(g, W, H, 40, 'rgba(255,248,225,.16)', 30, 120, seed + 1);
    for (let y = 0; y < H; y += 32) for (let x = (y / 32 % 2) * 32; x < W; x += 64) { g.strokeStyle = 'rgba(90,70,45,.22)'; g.strokeRect(x + .5, y + .5, 64, 32); B.strokeStyle = '#777'; B.lineWidth = 2; B.strokeRect(x, y, 64, 32); }
    for (let f = 0; f < 7; f++) {
      const y1 = floors[f], y0 = floors[f + 1];
      for (let b = 0; b < 4; b++) {
        const x = b * bay;
        if (f === 0) { // boutique
          const c = ['#24443a', '#6b1f26', '#1f3557', '#3a2a20'][(b >> 1) + (seed % 2) * 2]; g.fillStyle = c; g.fillRect(x + 4, y0 + 22, bay - 8, 168); B.fillStyle = '#888'; B.fillRect(x + 4, y0 + 22, bay - 8, 168);
          const G = g.createLinearGradient(0, y0 + 60, 0, y1); G.addColorStop(0, '#2c3a44'); G.addColorStop(1, '#6a6552'); g.fillStyle = G; g.fillRect(x + 24, y0 + 66, bay - 48, 92); B.fillStyle = '#555'; B.fillRect(x + 24, y0 + 66, bay - 48, 92);
          g.fillStyle = 'rgba(240,220,170,.9)'; g.font = '600 24px Georgia'; g.textAlign = 'center'; g.fillText(['Boulangerie', 'Librairie', 'Fleuriste', 'Fromagerie', 'Café', 'Jouets', 'Chocolats', 'Musique'][b + (seed % 2) * 4], x + bay / 2, y0 + 52);
          E.fillStyle = '#b87a3a'; E.fillRect(x + 24, y0 + 66, bay - 48, 92); g.strokeStyle = c; g.lineWidth = 6; g.beginPath(); g.moveTo(x + bay / 2, y0 + 66); g.lineTo(x + bay / 2, y1 - 30); g.stroke(); continue;
        }
        const w = 84, h = f === 6 ? 62 : f === 5 ? 98 : 118, wx = x + (bay - w) / 2, wy = y1 - h - (f === 6 ? 14 : 8);
        g.fillStyle = '#eadcbd'; g.fillRect(wx - 16, wy - 16, w + 32, h + 18); B.fillStyle = '#d8d8d8'; B.fillRect(wx - 16, wy - 16, w + 32, h + 18);
        g.fillStyle = 'rgba(70,50,30,.35)'; g.fillRect(wx - 16, wy + h, w + 32, 5); g.fillRect(wx - 20, wy - 22, w + 40, 4); B.fillStyle = '#fff'; B.fillRect(wx - 22, wy - 28, w + 44, 10);
        // volets et vitres
        g.fillStyle = '#8f9aa0'; g.fillRect(wx, wy, w, h); B.fillStyle = '#333'; B.fillRect(wx, wy, w, h);
        const G = g.createLinearGradient(wx, wy, wx + w, wy + h); G.addColorStop(0, '#54697a'); G.addColorStop(.5, '#26323c'); G.addColorStop(1, '#3b4c58'); g.fillStyle = G; g.fillRect(wx + 7, wy + 6, w - 14, h - 8);
        if (r() < .6) { g.fillStyle = 'rgba(240,235,220,.55)'; g.fillRect(wx + 8, wy + 6, 15, h - 10); g.fillRect(wx + w - 23, wy + 6, 15, h - 10); }
        g.fillStyle = '#e9e5da'; g.fillRect(wx + w / 2 - 4, wy, 8, h); for (let k = 1; k < 4; k++) g.fillRect(wx, wy + h * k / 4 - 2, w, 4);
        if (r() < .5) { E.fillStyle = ['#ffc46b', '#ffb04d', '#ffe0a3'][r() * 3 | 0]; E.fillRect(wx + 7, wy + 6, w / 2 - 12, h - 8); E.fillRect(wx + w / 2 + 5, wy + 6, w / 2 - 12, h - 8); E.fillStyle = '#000'; for (let k = 1; k < 4; k++) E.fillRect(wx, wy + h * k / 4 - 2, w, 4); }
      }
      g.fillStyle = '#e6d8b8'; g.fillRect(0, y0 - 4, W, 9); g.fillStyle = 'rgba(60,45,25,.4)'; g.fillRect(0, y0 + 5, W, 4); B.fillStyle = '#eee'; B.fillRect(0, y0 - 4, W, 9);
    }
    const S = g.createLinearGradient(0, H - 230, 0, H); S.addColorStop(0, 'rgba(50,40,30,0)'); S.addColorStop(1, 'rgba(40,32,25,.42)'); g.fillStyle = S; g.fillRect(0, H - 230, W, 230); grain(g, W, H, 16);
  });
  const m = new THREE.MeshStandardMaterial({ map: tex(col), normalMap: tex(relief(bump, 2.4), false), roughness: .82, emissiveMap: tex(glow), emissive: 0xffffff, emissiveIntensity: 0 });
  emissives.push([m, 1.15]); return m;
}

export function makeMaterials() {
  const stoneC = cv(512, 512, g => { g.fillStyle = '#d6c8aa'; g.fillRect(0, 0, 512, 512); blotch(g, 512, 512, 50, 'rgba(110,85,55,.13)', 20, 110, 3); blotch(g, 512, 512, 30, 'rgba(255,250,235,.2)', 20, 80, 4); g.strokeStyle = 'rgba(80,60,40,.3)'; for (let y = 0; y < 512; y += 64) for (let x = (y / 64 % 2) * 64; x < 640; x += 128) g.strokeRect(x - 64, y, 128, 64); grain(g, 512, 512, 26); });
  const stoneB = cv(512, 512, g => { g.fillStyle = '#aaa'; g.fillRect(0, 0, 512, 512); g.strokeStyle = '#444'; g.lineWidth = 3; for (let y = 0; y < 512; y += 64) for (let x = (y / 64 % 2) * 64; x < 640; x += 128) g.strokeRect(x - 64, y, 128, 64); grain(g, 512, 512, 40); });
  const zincC = cv(256, 256, g => { g.fillStyle = '#76838c'; g.fillRect(0, 0, 256, 256); blotch(g, 256, 256, 24, 'rgba(210,220,225,.16)', 20, 80, 6); blotch(g, 256, 256, 14, 'rgba(40,50,55,.2)', 20, 60, 7); for (let x = 0; x < 256; x += 64) { g.fillStyle = '#4c575f'; g.fillRect(x, 0, 3, 256); g.fillStyle = '#a9b5bb'; g.fillRect(x + 3, 0, 3, 256); } grain(g, 256, 256, 14); });
  const railC = cv(256, 128, g => { g.clearRect(0, 0, 256, 128); g.strokeStyle = '#15181b'; g.lineWidth = 7; g.strokeRect(-9, 6, 280, 116); g.lineWidth = 5; for (let x = 0; x < 256; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 128); g.stroke(); g.beginPath(); g.arc(x + 16, 46, 11, 0, 7); g.stroke(); g.beginPath(); g.moveTo(x, 118); g.quadraticCurveTo(x + 16, 40, x + 32, 118); g.stroke(); } });
  const leafC = cv(256, 256, g => { const r = rng(12); for (let i = 0; i < 95; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * 104; g.save(); g.translate(128 + Math.cos(a) * d, 128 + Math.sin(a) * d); g.rotate(r() * 6.28); g.fillStyle = `hsl(${74 + r() * 34} ${34 + r() * 22}% ${24 + r() * 25}%)`; g.beginPath(); g.moveTo(0, -17); g.quadraticCurveTo(13, -4, 0, 17); g.quadraticCurveTo(-13, -4, 0, -17); g.fill(); g.restore(); } });
  const barkC = cv(128, 256, g => { g.fillStyle = '#7b7158'; g.fillRect(0, 0, 128, 256); blotch(g, 128, 256, 24, 'rgba(210,205,165,.6)', 6, 22, 2); blotch(g, 128, 256, 24, 'rgba(60,50,35,.5)', 6, 22, 8); grain(g, 128, 256, 24); });
  const goldC = mat(0xf2b632, { metalness: .9, roughness: .28 });
  const M = {
    fac0: facade(20), fac1: facade(31),
    stone: mat(0xffffff, { map: tex(stoneC), normalMap: tex(relief(stoneB, 1.6), false), roughness: .9 }),
    white: mat(0xf4f0e6, { map: tex(cv(256, 256, g => { g.fillStyle = '#fbf8f0'; g.fillRect(0, 0, 256, 256); blotch(g, 256, 256, 30, 'rgba(150,140,120,.14)', 14, 60, 13); g.strokeStyle = 'rgba(110,100,85,.25)'; for (let y = 0; y < 256; y += 32) for (let x = (y / 32 % 2) * 32; x < 300; x += 64) g.strokeRect(x - 32, y, 64, 32); grain(g, 256, 256, 14); })), roughness: .75 }),
    trim: mat(0xe3d5b6, { roughness: .85 }), dark: mat(0x23262b, { roughness: .6 }), zinc: mat(0xffffff, { map: tex(zincC), roughness: .42, metalness: .45 }),
    rail: new THREE.MeshStandardMaterial({ map: tex(railC), alphaTest: .4, side: 2, roughness: .5, metalness: .4 }), brick: mat(0xa8583c), pot: mat(0xc06a44),
    iron: mat(0x2b3a35, { metalness: .55, roughness: .45 }), tower: mat(0x7c5a3c, { metalness: .45, roughness: .5, emissive: 0xffa53a, emissiveIntensity: 0 }),
    bark: mat(0xffffff, { map: tex(barkC) }), leaf: new THREE.MeshStandardMaterial({ map: tex(leafC), alphaTest: .42, side: 2, roughness: .8 }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0x9fc4d0, metalness: .1, roughness: .04, transparent: true, opacity: .42, envMapIntensity: 1.8, side: 2, depthWrite: false }),
    lamp: mat(0xfff1cf, { emissive: 0xffc56e, emissiveIntensity: .1 }), gold: goldC, wood: mat(0x80532f), green: mat(0x1f4d3b, { roughness: .45 }), red: mat(0xb3252c), cream: mat(0xf5ead0), blue: mat(0x1d4a94, { roughness: .4 }), hedge: mat(0x3d5a2c, { roughness: 1 }), flower: mat(0xd94f6c), bell: mat(0xffffff, { roughness: .5 }), slate: mat(0x4b5a63, { roughness: .6 }), copper: mat(0x6aa08c, { roughness: .7 }), lampion: mat(0xff6a3c, { emissive: 0xff5a20, emissiveIntensity: .25 }),
  };
  emissives.push([M.lamp, 3.2], [M.tower, .3], [M.lampion, 2.4]);
  return M;
}
