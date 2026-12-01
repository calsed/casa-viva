import { describe, expect, it } from 'vitest';
import { hashBytes, kindsIn, mockHouse, parseHouseJson, partitionWalls, worldRooms } from './house';

describe('house plans', () => {
  it('picks the same mock for the same bytes', () => {
    const bytes = new Uint8Array([1, 2, 3, 9, 9]);
    const seed = hashBytes(bytes);
    expect(hashBytes(bytes)).toBe(seed);
    expect(mockHouse(seed)).toEqual(mockHouse(seed));
    expect(mockHouse(seed).source).toBe('mock');
    expect(mockHouse(0).name).not.toBe(mockHouse(1).name);
  });

  it('reads a vision reply, including markdown fences and english kinds', () => {
    const house = parseHouseJson(`\`\`\`json
{"name":"Sobrado","width":99,"depth":3,"rooms":[
  {"kind":"kitchen","name":"Cozinha clara","x":0,"z":0,"w":0.5,"d":0.5},
  {"kind":"nope","name":"X","x":0,"z":0,"w":0.2,"d":0.2}
]}
\`\`\``);
    expect(house.source).toBe('vision');
    expect(house.width).toBe(16);
    expect(house.depth).toBe(6);
    expect(house.rooms).toHaveLength(1);
    expect(house.rooms[0]?.kind).toBe('cozinha');
    expect(kindsIn(house)).toEqual(['cozinha']);
  });

  it('rejects a reply with no rooms', () => {
    expect(() => parseHouseJson('{"rooms":[]}')).toThrow(/cômodo/);
  });

  it('builds doorway gaps between rooms', () => {
    const rooms = worldRooms(mockHouse(0));
    const walls = partitionWalls(rooms);
    expect(walls.length).toBeGreaterThan(0);
    expect(walls.every((wall) => wall.x1 === wall.x2 || wall.z1 === wall.z2)).toBe(true);
  });
});
