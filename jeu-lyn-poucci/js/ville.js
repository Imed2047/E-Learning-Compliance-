// Quelle enquête jouer ? Le choix est gardé sur l'appareil ; le décor correspondant est construit au chargement.
export const KEY = 'lyn-poucci-v1', CAS_LISTE = ['paris', 'nuage', 'brioche', 'fantome', 'recre', 'livre', 'envers', 'geants', 'musee', 'foret', 'aqua', 'espace', 'hammam', 'tapis', 'yennayer', 'kahina'];
let d = {}; try { d = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { }
const h = (globalThis.location?.hash || '').slice(1);
export const CAS = CAS_LISTE.includes(h) ? h : CAS_LISTE.includes(d.cas) ? d.cas : 'paris';
export const NAN = CAS !== 'paris'; // moteur commun à Nanterre, à l'école et aux sorties
export const ECOLES = ['recre', 'livre', 'envers'], ECOLE = ECOLES.includes(CAS);
const LIEUX = { geants: 'Dans la classe', musee: 'Sortie au musée', foret: 'Classe verte', aqua: 'Sortie à l’aquarium', espace: 'Sortie dans l’espace', hammam: 'Khenchela, Algérie', tapis: 'Khenchela, Algérie', yennayer: 'Khenchela, Algérie', kahina: 'Khenchela, Algérie' };
export const KHEN = ['hammam', 'tapis', 'yennayer', 'kahina'].includes(CAS); // le voyage en Algérie, sur le moteur des sorties
export const SORTIES = Object.keys(LIEUX), SORTIE = SORTIES.includes(CAS);
export const lieuDe = id => id === 'paris' ? 'Paris' : ECOLES.includes(id) ? 'École Lucie Aubrac' : LIEUX[id] || 'Nanterre';
