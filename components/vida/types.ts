/** A need is 0–100, where 100 means fully satisfied. */
export const NEED_IDS = ['fome', 'energia', 'higiene', 'social', 'diversao', 'bexiga'] as const;

export type NeedId = (typeof NEED_IDS)[number];

export type Needs = Record<NeedId, number>;

export const NEED_LABELS: Record<NeedId, string> = {
  fome: 'Fome',
  energia: 'Energia',
  higiene: 'Higiene',
  social: 'Social',
  diversao: 'Diversão',
  bexiga: 'Bexiga',
};

export const ROOM_KINDS = ['sala', 'cozinha', 'quarto', 'banheiro', 'jantar', 'escritorio'] as const;

export type RoomKind = (typeof ROOM_KINDS)[number];

export const ROOM_LABELS: Record<RoomKind, string> = {
  sala: 'Sala',
  cozinha: 'Cozinha',
  quarto: 'Quarto',
  banheiro: 'Banheiro',
  jantar: 'Sala de jantar',
  escritorio: 'Escritório',
};

/** Fractions of the footprint. Origin is the north-west corner; w goes east, d goes south. */
export interface PlanRoom {
  kind: RoomKind;
  name: string;
  x: number;
  z: number;
  w: number;
  d: number;
}

export interface GeneratedHouse {
  name: string;
  width: number;
  depth: number;
  rooms: PlanRoom[];
  source: 'vision' | 'mock';
}

export type ActivityId = 'comer' | 'dormir' | 'banho' | 'conversar' | 'jogar' | 'banheiro';

export interface Activity {
  id: ActivityId;
  label: string;
  room: RoomKind;
  /** Points added to each need. A need left out does not change. */
  effects: Partial<Record<NeedId, number>>;
}
