import { layoutStore } from '@/components/room-organizer/hooks/use-layout-store';
import { FURNITURE_CATALOG } from '@/components/room-organizer/lib/constants';
import { partitionWalls, worldRooms, type WorldRoom } from './house';
import type { GeneratedHouse, RoomKind } from './types';
import type { CatalogItem } from '@/components/room-organizer/lib/types';

const PIECES: Record<RoomKind, readonly string[]> = {
  sala: ['Sofa', 'Coffee Table', 'TV Stand', 'House Plant', 'Adult'],
  cozinha: ['Refrigerator', 'Stove', 'Kitchen Sink'],
  quarto: ['Double Bed', 'Nightstand', 'Wardrobe'],
  banheiro: ['Toilet', 'Shower', 'Bathtub'],
  jantar: ['Dining Table', 'Dining Chair', 'Dining Chair'],
  escritorio: ['Desk', 'Office Chair', 'Bookshelf'],
};

const SPOTS = [
  { x: 0, z: 0 },
  { x: -0.28, z: -0.18 },
  { x: 0.26, z: -0.12 },
  { x: 0, z: 0.24 },
  { x: -0.18, z: 0.22 },
] as const;

function catalogPiece(name: string): CatalogItem | null {
  const found = FURNITURE_CATALOG.find((item) => item.name === name);
  return found ?? null;
}

function placeIn(room: WorldRoom, index: number, itemWidth: number, itemDepth: number): { x: number; z: number } | null {
  const spot = SPOTS[index % SPOTS.length] ?? SPOTS[0];
  const x = room.x + room.w / 2 + spot.x * room.w;
  const z = room.z + room.d / 2 + spot.z * room.d;
  const margin = 0.08;
  if (x - itemWidth / 2 < room.x + margin || x + itemWidth / 2 > room.x + room.w - margin) return null;
  if (z - itemDepth / 2 < room.z + margin || z + itemDepth / 2 > room.z + room.d - margin) return null;
  return { x: Math.round(x * 100) / 100, z: Math.round(z * 100) / 100 };
}

/** Replace the ground floor with the generated rooms, walls and furniture. */
export function applyGeneratedHouse(house: GeneratedHouse): void {
  const actions = layoutStore.getState().actions;
  actions.setActiveFloorIndex(0);
  while (layoutStore.getState().layout.floors.length > 1) {
    actions.removeFloor(layoutStore.getState().layout.floors.length - 1);
  }
  actions.setWidth(house.width);
  actions.setHeight(house.depth);
  actions.clearItems();
  actions.clearInteriorWalls();
  const existing = layoutStore.getState().layout.floors[0]?.zones ?? [];
  for (const zone of existing) actions.removeZone(zone.id);
  actions.setName(house.name);
  actions.renameFloor(0, 'Térreo');
  actions.setFloorPattern('wood');

  const rooms = worldRooms(house);
  const walls = partitionWalls(rooms);
  if (walls.length > 0) {
    actions.addInteriorWalls(walls.map((wall, index) => ({ id: `vida-w-${index}`, ...wall })));
  }
  for (const room of rooms) {
    actions.addZone({
      name: room.name,
      color: room.color,
      x: room.x,
      z: room.z,
      w: room.w,
      d: room.d,
      floorPattern: room.floorPattern,
    });
  }
  for (const room of rooms) {
    PIECES[room.kind].forEach((name, index) => {
      const piece = catalogPiece(name);
      if (!piece) return;
      const position = placeIn(room, index, piece.width, piece.depth);
      if (!position) return;
      actions.addCatalogItem(piece, position);
    });
  }
}
