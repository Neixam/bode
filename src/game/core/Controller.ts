import type { GridPoint } from './Pathfinding';

/**
 * Base runtime controller interface for game entities.
 */
export interface IController {
  update(delta: number): void;
}

/**
 * Controller contract for entities that can follow a tile path.
 */
export interface IPathController extends IController {
  setPath(path: GridPoint[]): void;
  clearPath(): void;
  getPathLength(): number;
}
