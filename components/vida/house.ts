import { ROOM_KINDS, ROOM_LABELS, type GeneratedHouse, type PlanRoom, type RoomKind } from './types';
import type { FloorPattern } from '@/components/room-organizer/lib/types';

export interface WorldRoom {
  kind: RoomKind;
  name: string;
  color: string;
  floorPattern: FloorPattern;
  /** North-west corner and size, in metres. */
  x: number;
  z: number;
  w: number;
  d: number;
}

export interface WallSegment {
  x1: number;
  z1: number;
  x2: number;
  z2: number;
}

const ROOM_COLOR: Record<RoomKind, string> = {
  sala: '#7eb6d6',
  cozinha: '#e2b15a',
  quarto: '#c4a4d6',
  banheiro: '#8fd0c6',
  jantar: '#e09a7a',
  escritorio: '#9bb58a',
};

const ROOM_FLOOR: Record<RoomKind, FloorPattern> = {
  sala: 'wood',
  cozinha: 'tile',
  quarto: 'carpet',
  banheiro: 'tile',
  jantar: 'wood',
  escritorio: 'wood',
};

interface Template {
  name: string;
  width: number;
  depth: number;
  rooms: PlanRoom[];
}

/** Fixed plans. The same photo hash always picks the same one. */
export const MOCK_TEMPLATES: readonly Template[] = [
  {
    name: 'Casa térrea',
    width: 12,
    depth: 8,
    rooms: [
      { kind: 'quarto', name: 'Quarto', x: 0, z: 0, w: 0.42, d: 0.5 },
      { kind: 'banheiro', name: 'Banheiro', x: 0.42, z: 0, w: 0.22, d: 0.5 },
      { kind: 'escritorio', name: 'Escritório', x: 0.64, z: 0, w: 0.36, d: 0.5 },
      { kind: 'sala', name: 'Sala', x: 0, z: 0.5, w: 0.55, d: 0.5 },
      { kind: 'cozinha', name: 'Cozinha', x: 0.55, z: 0.5, w: 0.45, d: 0.5 },
    ],
  },
  {
    name: 'Apartamento',
    width: 9,
    depth: 9,
    rooms: [
      { kind: 'sala', name: 'Sala', x: 0, z: 0, w: 0.6, d: 0.55 },
      { kind: 'cozinha', name: 'Cozinha', x: 0.6, z: 0, w: 0.4, d: 0.55 },
      { kind: 'quarto', name: 'Quarto', x: 0, z: 0.55, w: 0.62, d: 0.45 },
      { kind: 'banheiro', name: 'Banheiro', x: 0.62, z: 0.55, w: 0.38, d: 0.45 },
    ],
  },
  {
    name: 'Casa da família',
    width: 14,
    depth: 10,
    rooms: [
      { kind: 'sala', name: 'Sala', x: 0, z: 0, w: 0.5, d: 0.5 },
      { kind: 'jantar', name: 'Jantar', x: 0.5, z: 0, w: 0.25, d: 0.5 },
      { kind: 'cozinha', name: 'Cozinha', x: 0.75, z: 0, w: 0.25, d: 0.5 },
      { kind: 'quarto', name: 'Quarto', x: 0, z: 0.5, w: 0.4, d: 0.5 },
      { kind: 'quarto', name: 'Quarto das crianças', x: 0.4, z: 0.5, w: 0.35, d: 0.5 },
      { kind: 'banheiro', name: 'Banheiro', x: 0.75, z: 0.5, w: 0.25, d: 0.5 },
    ],
  },
  {
    name: 'Estúdio',
    width: 8,
    depth: 7,
    rooms: [
      { kind: 'sala', name: 'Sala', x: 0, z: 0, w: 1, d: 0.45 },
      { kind: 'cozinha', name: 'Cozinha', x: 0, z: 0.45, w: 0.55, d: 0.55 },
      { kind: 'banheiro', name: 'Banheiro', x: 0.55, z: 0.45, w: 0.45, d: 0.28 },
      { kind: 'quarto', name: 'Quarto', x: 0.55, z: 0.73, w: 0.45, d: 0.27 },
    ],
  },
];

/** FNV-1a, so the same photo bytes always choose the same plan. */
export function hashBytes(bytes: Uint8Array): number {
  let hash = 2166136261;
  for (const byte of bytes) {
    hash ^= byte;
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function mockHouse(seed: number): GeneratedHouse {
  const index = Math.abs(seed) % MOCK_TEMPLATES.length;
  const template = MOCK_TEMPLATES[index] ?? MOCK_TEMPLATES[0];
  if (!template) throw new Error('Sem planta local.');
  return {
    name: template.name,
    width: template.width,
    depth: template.depth,
    rooms: template.rooms.map((room) => ({ ...room })),
    source: 'mock',
  };
}

function fold(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .trim();
}

const KIND_ALIASES: Record<string, RoomKind> = {
  sala: 'sala',
  living: 'sala',
  'living room': 'sala',
  estar: 'sala',
  cozinha: 'cozinha',
  kitchen: 'cozinha',
  quarto: 'quarto',
  bedroom: 'quarto',
  dormitorio: 'quarto',
  banheiro: 'banheiro',
  bathroom: 'banheiro',
  wc: 'banheiro',
  lavabo: 'banheiro',
  jantar: 'jantar',
  dining: 'jantar',
  'dining room': 'jantar',
  escritorio: 'escritorio',
  office: 'escritorio',
  estudo: 'escritorio',
};

function asKind(value: unknown): RoomKind | null {
  if (typeof value !== 'string') return null;
  return KIND_ALIASES[fold(value)] ?? null;
}

function fraction(value: unknown): number | null {
  if (typeof value !== 'number' || !Number.isFinite(value)) return null;
  return Math.min(1, Math.max(0, value));
}

function planRoom(value: unknown): PlanRoom | null {
  if (!value || typeof value !== 'object') return null;
  const record = value as Record<string, unknown>;
  const kind = asKind(record.kind);
  const x = fraction(record.x);
  const z = fraction(record.z);
  const w = fraction(record.w);
  const d = fraction(record.d);
  if (!kind || x === null || z === null || w === null || d === null) return null;
  if (w < 0.08 || d < 0.08) return null;
  const rawName = typeof record.name === 'string' ? record.name.trim() : '';
  const name = (rawName || ROOM_LABELS[kind]).slice(0, 32);
  return { kind, name, x, z, w: Math.min(w, 1 - x), d: Math.min(d, 1 - z) };
}

export function parseHouseJson(raw: string): GeneratedHouse {
  const start = raw.indexOf('{');
  const end = raw.lastIndexOf('}');
  if (start < 0 || end <= start) throw new Error('A resposta não trouxe uma planta.');
  let data: unknown;
  try {
    data = JSON.parse(raw.slice(start, end + 1));
  } catch {
    throw new Error('A resposta não veio em JSON.');
  }
  if (!data || typeof data !== 'object') throw new Error('A resposta não veio em JSON.');
  const record = data as Record<string, unknown>;
  const width = typeof record.width === 'number' ? record.width : 10;
  const depth = typeof record.depth === 'number' ? record.depth : 8;
  const rooms = Array.isArray(record.rooms) ? record.rooms.map(planRoom).filter((room): room is PlanRoom => room !== null) : [];
  if (rooms.length === 0) throw new Error('A foto não gerou nenhum cômodo reconhecível.');
  const rawName = typeof record.name === 'string' ? record.name.trim() : '';
  return {
    name: (rawName || 'Casa da foto').slice(0, 32),
    width: Math.min(16, Math.max(6, width)),
    depth: Math.min(16, Math.max(6, depth)),
    rooms: rooms.slice(0, 8),
    source: 'vision',
  };
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

export function worldRooms(house: GeneratedHouse): WorldRoom[] {
  return house.rooms.map((room) => ({
    kind: room.kind,
    name: room.name,
    color: ROOM_COLOR[room.kind],
    floorPattern: ROOM_FLOOR[room.kind],
    x: round2(-house.width / 2 + room.x * house.width),
    z: round2(-house.depth / 2 + room.z * house.depth),
    w: round2(room.w * house.width),
    d: round2(room.d * house.depth),
  }));
}

const DOOR_GAP = 0.9;
const MIN_SEGMENT = 0.4;
const EDGE_TOLERANCE = 0.08;

function overlap(a0: number, a1: number, b0: number, b1: number): number {
  return Math.min(a1, b1) - Math.max(a0, b0);
}

function withDoor(start: number, end: number): Array<[number, number]> {
  const length = end - start;
  if (length < 0.3) return [];
  if (length < DOOR_GAP + MIN_SEGMENT) return [[round2(start), round2(end)]];
  const mid = (start + end) / 2;
  const segments: Array<[number, number]> = [];
  if (mid - DOOR_GAP / 2 - start >= MIN_SEGMENT) segments.push([round2(start), round2(mid - DOOR_GAP / 2)]);
  if (end - (mid + DOOR_GAP / 2) >= MIN_SEGMENT) segments.push([round2(mid + DOOR_GAP / 2), round2(end)]);
  return segments;
}

/** Interior walls along shared room edges, with a doorway in the longer ones. */
export function partitionWalls(rooms: readonly WorldRoom[]): WallSegment[] {
  const walls: WallSegment[] = [];
  for (let i = 0; i < rooms.length; i += 1) {
    const left = rooms[i];
    if (!left) continue;
    for (let j = 0; j < rooms.length; j += 1) {
      if (i === j) continue;
      const right = rooms[j];
      if (!right) continue;
      if (Math.abs(left.x + left.w - right.x) <= EDGE_TOLERANCE && overlap(left.z, left.z + left.d, right.z, right.z + right.d) >= 0.6) {
        const z0 = Math.max(left.z, right.z);
        const z1 = Math.min(left.z + left.d, right.z + right.d);
        const x = round2(left.x + left.w);
        for (const [a, b] of withDoor(z0, z1)) walls.push({ x1: x, z1: a, x2: x, z2: b });
      }
      if (Math.abs(left.z + left.d - right.z) <= EDGE_TOLERANCE && overlap(left.x, left.x + left.w, right.x, right.x + right.w) >= 0.6) {
        const x0 = Math.max(left.x, right.x);
        const x1 = Math.min(left.x + left.w, right.x + right.w);
        const z = round2(left.z + left.d);
        for (const [a, b] of withDoor(x0, x1)) walls.push({ x1: a, z1: z, x2: b, z2: z });
      }
    }
  }
  return walls;
}

export function kindsIn(house: GeneratedHouse): RoomKind[] {
  return ROOM_KINDS.filter((kind) => house.rooms.some((room) => room.kind === kind));
}
