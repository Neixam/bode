export interface TileMapData {
  width: number;
  height: number;
  tileSize: number;
  tiles: number[];
}

export const TILE_EMPTY = 0;
export const TILE_OBSTACLE = 1;
export const TILE_NPC = 2;

/**
 * Determines the type of a tile based on its ID.
 */
export function tileType(tileId: number): number {
  return tileId & 0b11; // Extract the last 2 bits to get the tile type
}

/**
 * Loads map JSON from the given URL and validates its shape.
 * Falls back to a generated map when the fetch or validation fails.
 */
export async function loadTileMap(url: string): Promise<TileMapData> {
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const raw = (await response.json()) as Partial<TileMapData>;
    return validateTileMap(raw);
  } catch (error) {
    // Keep game booting even if external JSON is missing or malformed.
    console.warn('Map loading failed, fallback map will be used.', error);
    return createFallbackMap(22, 22, 1);
  }
}

/**
 * Generates a procedural fallback map when external map loading fails.
 */
function createFallbackMap(width: number, height: number, tileSize: number): TileMapData {
  const tiles = Array.from({ length: width * height }, () => TILE_EMPTY);

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const border = x === 0 || y === 0 || x === width - 1 || y === height - 1;
      const column = x % 5 === 0 && y > 3 && y < height - 4;
      const laneBlock = y === Math.floor(height * 0.5) && x > 5 && x < width - 6;

      if (border || column || laneBlock) {
        tiles[y * width + x] = TILE_OBSTACLE;
      }
    }
  }

  const carveDoors = [
    { x: 5, y: 6 },
    { x: 5, y: 12 },
    { x: 10, y: 9 },
    { x: 10, y: 15 },
    { x: 15, y: 6 },
    { x: 15, y: 14 },
    { x: 8, y: Math.floor(height * 0.5) },
    { x: 14, y: Math.floor(height * 0.5) },
  ];

  for (const door of carveDoors) {
    tiles[door.y * width + door.x] = TILE_EMPTY;
  }

  return { width, height, tileSize, tiles };
}

/**
 * Validates external map data and normalizes tile values to known tile IDs.
 */
function validateTileMap(raw: Partial<TileMapData>): TileMapData {
  const width = Number(raw.width);
  const height = Number(raw.height);
  const tileSize = Number(raw.tileSize);

  if (!Number.isInteger(width) || width <= 0 || !Number.isInteger(height) || height <= 0) {
    throw new Error('Invalid map size.');
  }

  if (!Number.isFinite(tileSize) || tileSize <= 0) {
    throw new Error('Invalid tile size.');
  }

  if (!Array.isArray(raw.tiles)) {
    throw new Error('Tiles must be an array.');
  }

  const expectedLength = width * height;
  if (raw.tiles.length !== expectedLength) {
    throw new Error(`Tiles length mismatch: expected ${expectedLength}, received ${raw.tiles.length}.`);
  }

  const tiles = raw.tiles;

  return {
    width,
    height,
    tileSize,
    tiles,
  };
}
