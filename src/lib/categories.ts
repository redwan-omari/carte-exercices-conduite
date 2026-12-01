/** Les 4 compétences du programme de formation (REMC). */
export type Competence = 'C1' | 'C2' | 'C3' | 'C4'
export type GroupId = Competence | 'autre' | 'ancien'

export interface Group {
  id: GroupId
  label: string
  /** Couleur de la compétence : contour des repères sur la carte. */
  color: string
}

export interface Category {
  id: string
  /** Repère du programme, ex. « C1 d ». */
  code?: string
  label: string
  emoji: string
  color: string
  group: GroupId
}

export const GROUPS: Group[] = [
  { id: 'C1', label: 'Maîtriser le maniement', color: '#2563eb' },
  { id: 'C2', label: 'Appréhender la route', color: '#dc2626' },
  { id: 'C3', label: 'Circuler en conditions difficiles', color: '#eab308' },
  { id: 'C4', label: 'Conduite autonome', color: '#16a34a' },
  { id: 'autre', label: 'Autre', color: '#475569' },
  { id: 'ancien', label: 'Anciennes catégories (à reclasser)', color: '#64748b' },
]
const GROUP_BY_ID = new Map(GROUPS.map((g) => [g.id, g]))
export const getGroup = (id: GroupId): Group => GROUP_BY_ID.get(id)!

function cat(group: Competence, id: string, code: string, label: string, emoji: string): Category {
  return { id, code: `${group} ${code}`, label, emoji, color: getGroup(group).color, group }
}

/**
 * Types d'exercices. Pour en ajouter un : ajoutez une ligne ici
 * (identifiant en minuscules, sans espace). Aucune modification SQL n'est nécessaire.
 * Ne jamais réutiliser ni supprimer un identifiant encore utilisé par des lieux.
 */
export const CATEGORIES: Category[] = [
  cat('C1', 'c1-demarrer-plat', 'd', "Démarrer et s'arrêter sur terrain plat", '⏯️'),
  cat('C1', 'c1-cote', 'd', 'Démarrer en côte', '⛰️'),
  cat('C1', 'c1-accelerateur', 'e', "Doser l'accélérateur", '⚡'),
  cat('C1', 'c1-freinage', 'e', 'Doser le freinage', '🛑'),
  cat('C1', 'c1-monter-vitesses', 'f', 'Monter les vitesses', '⚙️'),
  cat('C1', 'c1-retrograder', 'f', 'Rétrograder (3e → 2e)', '🔽'),
  cat('C1', 'c1-information', 'h', "Prendre l'information avant de ralentir ou tourner", '👀'),
  cat('C1', 'c1-marche-arriere', 'i', 'Marche arrière en ligne droite', '⏪'),
  cat('C1', 'c1-demi-tour', 'i', 'Demi-tour', '↩️'),

  cat('C2', 'c2-signalisation', 'a', 'Signalisation et indices utiles', '🚸'),
  cat('C2', 'c2-placement', 'b', 'Placement et choix de voie', '↔️'),
  cat('C2', 'c2-allure', 'c', "Adapter l'allure", '⏱️'),
  cat('C2', 'c2-intersections', 'd', 'Intersections et priorités', '🔀'),
  cat('C2', 'c2-tourner-droite', 'e', 'Tourner à droite en agglomération', '➡️'),
  cat('C2', 'c2-tourner-gauche', 'e', 'Tourner à gauche en agglomération', '⬅️'),
  cat('C2', 'c2-giratoire', 'f', 'Ronds-points / giratoires', '🔄'),
  cat('C2', 'c2-bataille', 'g', 'Stationner en bataille', '🚙'),
  cat('C2', 'c2-creneau', 'g', 'Stationner en créneau', '🅿️'),
  cat('C2', 'c2-epi', 'g', 'Stationner en épi', '↗️'),

  cat('C3', 'c3-distances', 'a', 'Distances de sécurité', '📏'),
  cat('C3', 'c3-croiser', 'b', 'Croiser un usager', '↕️'),
  cat('C3', 'c3-depasser', 'b', 'Dépasser', '💨'),
  cat('C3', 'c3-virages', 'c', 'Virages', '🌀'),
  cat('C3', 'c3-declivite', 'c', 'Déclivité (montée, descente)', '🏔️'),
  cat('C3', 'c3-usagers', 'd', 'Autres usagers (piétons, vélos…)', '🚲'),
  cat('C3', 'c3-voie-rapide', 'e', "Voie rapide (s'insérer, circuler, sortir)", '🛣️'),

  cat('C4', 'c4-itineraire', 'a', 'Itinéraire en autonomie', '🗺️'),
  cat('C4', 'c4-eco', 'g', 'Éco-conduite', '🌱'),

  { id: 'autre', label: 'Autre', emoji: '📍', color: '#475569', group: 'autre' },

  // Anciennes catégories : gardées pour les lieux déjà créés, jusqu'à ce qu'ils soient reclassés.
  // Elles n'apparaissent plus dans les choix tant qu'aucun lieu ne les utilise.
  { id: 'creneau', label: 'Créneau', emoji: '🅿️', color: '#2563eb', group: 'ancien' },
  { id: 'bataille', label: 'Rangement en bataille', emoji: '⬆️', color: '#0891b2', group: 'ancien' },
  { id: 'epi', label: 'Rangement en épi', emoji: '↗️', color: '#0d9488', group: 'ancien' },
  { id: 'demi-tour', label: 'Demi-tour', emoji: '↩️', color: '#7c3aed', group: 'ancien' },
  { id: 'cote', label: 'Démarrage en côte', emoji: '⛰️', color: '#a16207', group: 'ancien' },
  { id: 'giratoire', label: 'Rond-point / giratoire', emoji: '🔄', color: '#16a34a', group: 'ancien' },
  { id: 'intersection', label: 'Intersection / priorités', emoji: '✖️', color: '#dc2626', group: 'ancien' },
  { id: 'insertion', label: 'Insertion voie rapide', emoji: '🛣️', color: '#ea580c', group: 'ancien' },
  { id: 'ville', label: 'Circulation urbaine dense', emoji: '🏙️', color: '#db2777', group: 'ancien' },
  { id: 'campagne', label: 'Route de campagne / virages', emoji: '🌾', color: '#65a30d', group: 'ancien' },
  { id: 'freinage', label: 'Freinage / arrêt de précision', emoji: '🛑', color: '#b91c1c', group: 'ancien' },
]

const BY_ID = new Map(CATEGORIES.map((c) => [c.id, c]))

export function getCategory(id: string): Category {
  return BY_ID.get(id) ?? BY_ID.get('autre')!
}

/** Compétence C1–C4 d'un exercice (null pour « Autre » et les anciennes catégories). */
export function competenceOf(c: Category): Competence | null {
  return c.group === 'autre' || c.group === 'ancien' ? null : c.group
}

/** Nom complet affiché, ex. « C1 d · Démarrer en côte ». */
export const categoryName = (c: Category) => (c.code ? `${c.code} · ${c.label}` : c.label)

export const categoriesOf = (g: GroupId) => CATEGORIES.filter((c) => c.group === g)
