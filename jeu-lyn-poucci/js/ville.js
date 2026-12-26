// Quelle enquête jouer ? Le choix est gardé sur l'appareil ; le décor correspondant est construit au chargement.
export const KEY = 'lyn-poucci-v1', CAS_LISTE = ['nuage', 'brioche', 'fantome', 'paris'];
let d = {}; try { d = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { }
const h = (globalThis.location?.hash || '').slice(1);
export const CAS = CAS_LISTE.includes(h) ? h : CAS_LISTE.includes(d.cas) ? d.cas : 'nuage';
export const NAN = CAS !== 'paris';
