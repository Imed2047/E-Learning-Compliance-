// Quelle enquête jouer ? Le choix est gardé sur l'appareil ; le décor correspondant est construit au chargement.
export const KEY = 'lyn-poucci-v1', CAS_LISTE = ['paris', 'nuage', 'brioche', 'fantome', 'recre', 'livre', 'envers', 'geants', 'musee', 'foret', 'aqua', 'espace', 'hammam', 'tapis', 'yennayer', 'kahina', 'horloge2', 'monet', 'armada', 'foire', 'gargouille', 'trevi', 'colisee', 'course', 'pirate', 'montre', 'jungle', 'hallouf'];
let d = {}; try { d = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { }
const h = (globalThis.location?.hash || '').slice(1);
export const CAS = CAS_LISTE.includes(h) ? h : CAS_LISTE.includes(d.cas) ? d.cas : 'paris';
export const NAN = CAS !== 'paris'; // moteur commun à Nanterre, à l'école et aux sorties
export const ECOLES = ['recre', 'livre', 'envers'], ECOLE = ECOLES.includes(CAS);
const LIEUX = { geants: 'Dans la classe', musee: 'Sortie au musée', foret: 'Classe verte', aqua: 'Sortie à l’aquarium', espace: 'Sortie dans l’espace', hammam: 'Khenchela, Algérie', tapis: 'Khenchela, Algérie', yennayer: 'Khenchela, Algérie', kahina: 'Khenchela, Algérie', horloge2: 'Rouen, Normandie', monet: 'Rouen, Normandie', armada: 'Rouen, Normandie', foire: 'Rouen, Normandie', gargouille: 'Rouen, Normandie', trevi: 'Rome, Italie', colisee: 'Rome, Italie', course: 'Rome, Italie', pirate: 'Lyn en vacances', montre: 'Lyn en vacances', jungle: 'Lyn en vacances', hallouf: 'Lyn en vacances' };
export const KHEN = ['hammam', 'tapis', 'yennayer', 'kahina'].includes(CAS); // le voyage en Algérie, sur le moteur des sorties
export const ROUEN = ['horloge2', 'monet', 'armada', 'foire', 'gargouille'].includes(CAS); // chez Sara, Riyad et Samy, sur le même moteur
export const ILE = ['pirate', 'montre', 'jungle', 'hallouf'].includes(CAS); // « Lyn en vacances » : les chasses au trésor de l'île du savoir
export const ROME = ILE || ['trevi', 'colisee', 'course'].includes(CAS); // avec Chahine et sa voiture rouge
export const SORTIES = Object.keys(LIEUX), SORTIE = SORTIES.includes(CAS);
export const lieuDe = id => id === 'paris' ? 'Paris' : ECOLES.includes(id) ? 'École Lucie Aubrac' : LIEUX[id] || 'Nanterre';
