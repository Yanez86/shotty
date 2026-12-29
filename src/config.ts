/** Sostituita dalla build con la versione di package.json. */
export const VERSION = '__APP_VERSION__';

/** Larghezza della scena in pixel logici: l'altezza segue le proporzioni dello schermo. */
export const VIEW_W = 195;
/** Altezza dell'orizzonte come frazione della scena. */
export const HORIZON = 0.31;
/** Mezza larghezza della strada, in pixel, alla distanza z = 1. */
export const ROAD_HALF = 82;
/** Distanza laterale dei palazzi (1 = bordo della strada). */
export const WALL_X = 1.42;

/** Velocità di marcia del plotone, in unità di profondità al secondo. */
export const MARCH_SPEED = 0.9;
export const METERS_PER_UNIT = 4;

export const SQUAD = {
  /** Omini disegnati al massimo; oltre, crescerà solo il contatore. */
  maxDrawn: 30,
  perRow: 6,
  gapX: 0.2,
  gapZ: 0.055,
  /** Profondità della prima fila. */
  frontZ: 1.32,
  /** L'omino più esterno arriva fin qui: abbastanza da stare sul marciapiede. */
  limitX: 1.22,
  /** Prontezza con cui il plotone raggiunge il dito. */
  follow: 16,
};

export const GUN = {
  shotsPerSecond: 4,
  bulletSpeed: 11,
  range: 13,
  /** Scarto laterale della canna rispetto al centro dell'omino. */
  offsetX: 0.07,
};
