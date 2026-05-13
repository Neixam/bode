import { TILE_ENEMY, TILE_OBSTACLE, type TileMapData } from './MapData';
import type { GridPoint } from './Pathfinding';

export interface CollisionMask {
  obstacles: boolean;
  enemies: boolean;
}

export interface RectHitbox {
  halfX: number;
  halfZ: number;
}

interface ColliderOptions {
  map: TileMapData;
  tileToWorld: (x: number, y: number) => { x: number; z: number };
  worldToTile: (x: number, z: number) => GridPoint;
  getTileValue: (x: number, y: number) => number;
  hitbox: RectHitbox;
  mask: CollisionMask;
}

export interface RectTileCollider {
  isTileBlocked: (x: number, y: number) => boolean;
  isTileSafe: (x: number, y: number) => boolean;
  getBlockingOverlapArea: (x: number, z: number) => number;
  canMoveTo: (currentX: number, currentZ: number, nextX: number, nextZ: number) => boolean;
  moveWithSliding: (currentX: number, currentZ: number, dx: number, dz: number) => { x: number; z: number };
}

/**
 * Builds a rectangular hitbox collider over tile-based maps.
 */
export function createRectTileCollider(options: ColliderOptions): RectTileCollider {
  const isInsideMap = (x: number, y: number): boolean =>
    x >= 0 && y >= 0 && x < options.map.width && y < options.map.height;

  const isTileValueBlocking = (tileValue: number): boolean => {
    if (tileValue === TILE_OBSTACLE) {
      return options.mask.obstacles;
    }

    if (tileValue === TILE_ENEMY) {
      return options.mask.enemies;
    }

    return false;
  };

  const isTileBlocked = (x: number, y: number): boolean => {
    if (!isInsideMap(x, y)) {
      return true;
    }

    return isTileValueBlocking(options.getTileValue(x, y));
  };

  const getBlockingOverlapArea = (x: number, z: number): number => {
    let totalOverlapArea = 0;
    const obstacleHalf = options.map.tileSize * 0.5;

    for (let y = 0; y < options.map.height; y += 1) {
      for (let tileX = 0; tileX < options.map.width; tileX += 1) {
        const tileValue = options.getTileValue(tileX, y);
        if (!isTileValueBlocking(tileValue)) {
          continue;
        }

        const obstacle = options.tileToWorld(tileX, y);
        const overlapX = options.hitbox.halfX + obstacleHalf - Math.abs(x - obstacle.x);
        const overlapZ = options.hitbox.halfZ + obstacleHalf - Math.abs(z - obstacle.z);

        if (overlapX > 0 && overlapZ > 0) {
          totalOverlapArea += overlapX * overlapZ;
        }
      }
    }

    return totalOverlapArea;
  };

  const hasBlockingOverlapAtWorld = (x: number, z: number): boolean => getBlockingOverlapArea(x, z) > 0;

  const isTileSafe = (x: number, y: number): boolean => {
    if (isTileBlocked(x, y)) {
      return false;
    }

    const world = options.tileToWorld(x, y);
    return !hasBlockingOverlapAtWorld(world.x, world.z);
  };

  const canMoveTo = (currentX: number, currentZ: number, nextX: number, nextZ: number): boolean => {
    const targetTile = options.worldToTile(nextX, nextZ);
    if (isTileBlocked(targetTile.x, targetTile.y)) {
      return false;
    }

    const nextOverlap = getBlockingOverlapArea(nextX, nextZ);
    if (nextOverlap <= 0) {
      return true;
    }

    const currentOverlap = getBlockingOverlapArea(currentX, currentZ);
    return currentOverlap > 0 && nextOverlap < currentOverlap;
  };

  const moveWithSliding = (currentX: number, currentZ: number, dx: number, dz: number): { x: number; z: number } => {
    const fullX = currentX + dx;
    const fullZ = currentZ + dz;
    if (canMoveTo(currentX, currentZ, fullX, fullZ)) {
      return { x: fullX, z: fullZ };
    }

    const preferX = Math.abs(dx) >= Math.abs(dz);
    const firstAxis = preferX ? { x: currentX + dx, z: currentZ } : { x: currentX, z: currentZ + dz };
    const secondAxis = preferX ? { x: currentX, z: currentZ + dz } : { x: currentX + dx, z: currentZ };

    if (canMoveTo(currentX, currentZ, firstAxis.x, firstAxis.z)) {
      return firstAxis;
    }

    if (canMoveTo(currentX, currentZ, secondAxis.x, secondAxis.z)) {
      return secondAxis;
    }

    return { x: currentX, z: currentZ };
  };

  return {
    isTileBlocked,
    isTileSafe,
    getBlockingOverlapArea,
    canMoveTo,
    moveWithSliding,
  };
}
