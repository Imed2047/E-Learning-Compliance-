// Ciel, soleil, lune, nuages et ambiance lumineuse de l'après-midi jusqu'à la nuit.
import * as THREE from 'three';
import { lerp, smooth, V } from './kit.js';
import { night, emissives } from './materials.js';
import { cityWindows } from './world.js';
const K = [ // heure, élévation, soleil, force, zénith, horizon, ambiance, exposition
  [0, 36, '#fff0da', 3.3, '#2f74c4', '#bcd9ea', .62, .82], [.45, 19, '#ffd6a0', 3.2, '#3b72b4', '#ecd6b4', .6, .84], [.75, 9, '#ff9a5a', 2.3, '#34508f', '#e8906a', .5, .8], [1, 42, '#8fa9e6', .75, '#050a20', '#1d2c58', .5, 1.15]];
export function makeSky(scene, renderer, W) {
  const O = W.sky || {}, H = K.map((k, i) => O.K?.[i] || k); // chaque monde peut avoir son propre ciel
  const u = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sun: { value: V() }, sc: { value: new THREE.Color() }, n: { value: 0 }, t: { value: 0 }, nu: { value: O.nuages ?? 1 }, et: { value: O.etoiles ?? 1 }, di: { value: O.disque ?? 1 } };
  const m = new THREE.ShaderMaterial({ side: 1, depthWrite: false, fog: false, uniforms: u, vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `
  varying vec3 d;uniform vec3 top,hor,sun,sc;uniform float n,t,nu,et,di;
  float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*ns(p);p=p*2.03+7.1;a*=.5;}return s;}
  void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(hor,top,pow(smoothstep(-.04,.62,y),.62));float a=max(dot(v,sun),0.);
  c+=di*sc*(pow(a,900.)*mix(14.,2.,n)+pow(a,60.)*.16+pow(a,7.)*.09*(1.-n*.7));c+=di*n*vec3(1.6,1.7,1.9)*smoothstep(.99915,.9994,a);
  vec2 q=v.xz/(y+.14)*1.15+t*.006;float f=fb(q),g=fb(q+sun.xz*.14);float k=smoothstep(.5,.76,f)*smoothstep(.0,.2,y)*nu;
  vec3 cl=mix(hor*.82+.06,sc*.34+hor*.55+.12,clamp((f-g)*4.+.55,0.,1.));cl=mix(cl,vec3(.05,.07,.14),n*.85);c=mix(c,cl,k*.82);
  vec2 s=floor(vec2(atan(v.z,v.x)*90.,asin(clamp(v.y,-1.,1.))*110.));float st=step(.9935,h(s));vec2 sf=fract(vec2(atan(v.z,v.x)*90.,asin(clamp(v.y,-1.,1.))*110.))-.5;c+=et*n*n*st*(1.-smoothstep(0.,.3,length(sf)))*(.6+.4*sin(t*3.+h(s+3.)*40.))*(1.-k)*smoothstep(0.,.2,y)*1.5;
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }` });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(850, 40, 24), m); dome.frustumCulled = false; dome.renderOrder = -1; scene.add(dome);
  const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; Object.assign(sun.shadow.camera, { left: -62, right: 62, top: 62, bottom: -62, near: 10, far: 330 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .06; sun.shadow.mapSize.set(2048, 2048); scene.add(sun, sun.target);
  const hemi = new THREE.HemisphereLight(0xffffff, 0x8a7a62, .4); scene.add(hemi); scene.fog = new THREE.Fog(0xffffff, ...(O.fog || [90, 520]));
  const pm = new THREE.PMREMGenerator(renderer), es = new THREE.Scene(), ed = new THREE.Mesh(dome.geometry, m), fl = new THREE.Mesh(new THREE.CircleGeometry(800, 24), new THREE.MeshBasicMaterial({ color: 0x8a8070 })); fl.rotation.x = -Math.PI / 2; fl.position.y = -30; es.add(ed, fl); let rt, last = -1; const dir = V(), c1 = new THREE.Color(), c2 = new THREE.Color();
  const S = { day: 0, sun, set(t) {
    S.day = t; let i = 0; while (i < 2 && t > H[i + 1][0]) i++; const a = H[i], b = H[i + 1], k = (t - a[0]) / (b[0] - a[0]), mixc = (j, o) => o.copy(c1.set(a[j])).lerp(c2.set(b[j]), k); const el = lerp(a[1], b[1], i === 2 ? smooth(.4, .6, k) : k) * Math.PI / 180, az = i === 2 && k > .5 ? -2.35 : -2.6;
    dir.set(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az)); mixc(4, u.top.value); mixc(5, u.hor.value); mixc(2, u.sc.value); u.sun.value.copy(dir); const n = u.n.value = smooth(.84, 1, t); night.value = smooth(.5, .86, t); sun.color.copy(u.sc.value); sun.intensity = lerp(a[3], b[3], k) * (i === 2 ? 1 - .85 * Math.exp(-(((k - .5) / .14) ** 2)) : 1);
    hemi.color.copy(u.hor.value).lerp(u.top.value, .4); if (O.gris) hemi.color.lerp(c1.set('#fff4e4'), O.gris); hemi.intensity = lerp(a[6], b[6], k) * (1 + n * 1.5); renderer.toneMappingExposure = lerp(a[7], b[7], k); scene.fog.color.copy(u.hor.value).lerp(u.top.value, .4).multiplyScalar(.9); if (O.fogC) scene.fog.color.lerpColors(c1.set(O.fogC), c2.copy(u.top.value), smooth(.3, 1, t) * .8); fl.material.color.copy(u.hor.value).multiplyScalar(.45);
    for (const [q, e] of emissives) q.emissiveIntensity = Math.max(q.userData.min || 0, e * night.value); const w = W.win ?? cityWindows(); if (w) w.emissiveIntensity = night.value; W.pane.emissiveIntensity = night.value * .9; W.glow.intensity = night.value * 90; W.halo.opacity = night.value * .85; W.sparkle.k.value = smooth(.8, .95, t) * 1; S.dir = dir;
    if (Math.abs(t - last) > .04 || t === 1 && last !== 1) { last = t; const o = rt; ed.visible = true; const g1 = u.top.value.clone(), g2 = u.hor.value.clone(); if (O.gris) for (const c of [u.top.value, u.hor.value, fl.material.color]) c.lerp(c1.setScalar((c.r + c.g + c.b) / 3), O.gris); rt = pm.fromScene(es, 0, 1, 1000); u.top.value.copy(g1); u.hor.value.copy(g2); scene.environment = rt.texture; o?.dispose(); }
  }, tick(t, cam, p) { u.t.value = t; dome.position.copy(cam.position); const q = 1; sun.target.position.set(Math.round(p.x / q) * q, p.y, Math.round(p.z / q) * q); sun.position.copy(sun.target.position).addScaledVector(dir, 160); } };
  return S;
}
export class Fireworks {
  constructor(scene, map, size = 2.4, n = 3000) { this.n = n; this.i = 0; const g = this.g = new THREE.BufferGeometry(); this.p = new Float32Array(this.n * 3).fill(-999); this.c = new Float32Array(this.n * 3); this.v = new Float32Array(this.n * 3); this.l = new Float32Array(this.n); g.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); g.setAttribute('color', new THREE.BufferAttribute(this.c, 3)); this.o = new THREE.Points(g, new THREE.PointsMaterial({ map, size, vertexColors: true, transparent: true, blending: 2, depthWrite: false, fog: false })); this.o.frustumCulled = false; scene.add(this.o); }
  burst(x, y, z, hue) { const c = new THREE.Color(), heart = Math.random() < .2; for (let k = 0; k < 190; k++) { const i = this.i++ % this.n, u = Math.random() * 2 - 1, a = Math.random() * 6.283, q = Math.sqrt(1 - u * u), s = 15 * (.85 + Math.random() * .25); this.p.set([x, y, z], i * 3); if (heart) { const h = 16 * Math.sin(a) ** 3, w = 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a); this.v.set([h * .15, w * .95, h * .95], i * 3); } else this.v.set([q * Math.cos(a) * s, u * s, q * Math.sin(a) * s], i * 3); c.setHSL((hue + Math.random() * .06) % 1, .95, .62).multiplyScalar(2); this.c.set([c.r, c.g, c.b], i * 3); this.l[i] = 1.9 + Math.random() * .7; } }
  // petit bouquet d’étincelles, pour les trouvailles
  eclat(x, y, z, hue, n = 50, s = 4) { const c = new THREE.Color(); for (let k = 0; k < n; k++) { const i = this.i++ % this.n, u = Math.random() * 1.6 - .6, a = Math.random() * 6.283, q = Math.sqrt(Math.max(0, 1 - u * u)), v = s * (.4 + Math.random() * .8); this.p.set([x, y, z], i * 3); this.v.set([q * Math.cos(a) * v, u * v + s * .35, q * Math.sin(a) * v], i * 3); c.setHSL((hue + Math.random() * .14) % 1, .95, .62).multiplyScalar(1.7); this.c.set([c.r, c.g, c.b], i * 3); this.l[i] = .9 + Math.random() * .9; } }
  tick(dt) { for (let i = 0; i < this.n; i++) { if (this.l[i] <= 0) continue; this.l[i] -= dt; const j = i * 3, k = Math.exp(-1.25 * dt); this.v[j] *= k; this.v[j + 1] = this.v[j + 1] * k - 3.6 * dt; this.v[j + 2] *= k; for (let q = 0; q < 3; q++) { this.p[j + q] += this.v[j + q] * dt; this.c[j + q] *= Math.exp(-.75 * dt); } if (this.l[i] <= 0) this.p[j + 1] = -999; } this.g.attributes.position.needsUpdate = this.g.attributes.color.needsUpdate = true; }
}
