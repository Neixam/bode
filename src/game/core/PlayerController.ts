import * as THREE from 'three';
import type { RectTileCollider } from './Collision';
import { Input } from './Input';
import type { IPathController } from './Controller';
import type { GridPoint } from './Pathfinding';
import { Direction } from './types/Direction';

interface PlayerControllerOptions {
  player: THREE.Mesh<THREE.BoxGeometry, THREE.MeshStandardMaterial>;
  input: Input;
  collider: RectTileCollider;
  speed: number;
  keyboardMoveEnabled: boolean;
  tileToWorld: (x: number, y: number) => { x: number; z: number };
}

/**
 * Handles player locomotion from keyboard input and click-to-move paths.
 */
export class PlayerController implements IPathController {
  private readonly player: THREE.Mesh<THREE.BoxGeometry, THREE.MeshStandardMaterial>;
  private readonly input: Input;
  private readonly collider: RectTileCollider;
  private readonly speed: number;
  private readonly keyboardMoveEnabled: boolean;
  private readonly tileToWorld: (x: number, y: number) => { x: number; z: number };

  private path: GridPoint[] = [];
  private currentDirection: Direction = "down";
  private isMoving = false;

  constructor(options: PlayerControllerOptions) {
    this.player = options.player;
    this.input = options.input;
    this.collider = options.collider;
    this.speed = options.speed;
    this.keyboardMoveEnabled = options.keyboardMoveEnabled;
    this.tileToWorld = options.tileToWorld;
  }
  
  getIsMoving(): boolean {
    return this.isMoving;
  }

  getDirection(): Direction {
    return this.currentDirection;
  }

  /**
   * Replaces the current click-to-move path.
   */
  setPath(path: GridPoint[]): void {
    this.path = path;
  }

  /**
   * Clears the current path.
   */
  clearPath(): void {
    this.path = [];
  }

  /**
   * Returns the remaining number of nodes in the current path.
   */
  getPathLength(): number {
    return this.path.length;
  }

  /**
   * Updates player position from keyboard movement or path following.
   */
  update(delta: number): void {
    this.isMoving = false;
    const moveAxis = new THREE.Vector2();

    if (this.keyboardMoveEnabled) {
      if (this.input.isDown('w') || this.input.isDown('arrowup')) {
        moveAxis.y += 1;
        this.currentDirection = "up";
      }
      if (this.input.isDown('s') || this.input.isDown('arrowdown')) {
        moveAxis.y -= 1;
        this.currentDirection = "down";
      }
      if (this.input.isDown('a') || this.input.isDown('arrowleft')) {
        moveAxis.x -= 1;
        this.currentDirection = "left";
      }
      if (this.input.isDown('d') || this.input.isDown('arrowright')) {
        moveAxis.x += 1;
        this.currentDirection = "right";
      }
    }

    if (moveAxis.lengthSq() > 0) {
      this.path = [];
    }

    if (moveAxis.lengthSq() > 0) {
      moveAxis.normalize();
      const dx = moveAxis.x * this.speed * delta;
      const dz = -moveAxis.y * this.speed * delta;
      const moved = this.collider.moveWithSliding(this.player.position.x, this.player.position.z, dx, dz);

      this.player.position.x = moved.x;
      this.player.position.z = moved.z;
      this.isMoving = true;
      return;
    }

    if (this.path.length <= 0) {
      return;
    }

    const nextTile = this.path[0];
    const destination = this.tileToWorld(nextTile.x, nextTile.y);
    const toDestination = new THREE.Vector2(
      destination.x - this.player.position.x,
      destination.z - this.player.position.z
    );

    const distance = toDestination.length();
    const step = this.speed * delta;

    if (distance <= 0.06 || distance <= step) {
      const moved = this.collider.moveWithSliding(
        this.player.position.x,
        this.player.position.z,
        destination.x - this.player.position.x,
        destination.z - this.player.position.z
      );
      this.player.position.x = moved.x;
      this.player.position.z = moved.z;

      if (Math.hypot(destination.x - moved.x, destination.z - moved.z) <= 0.06) {
        this.path.shift();
      } else {
        this.path = [];
      }
      return;
    }

    toDestination.normalize();
    const moved = this.collider.moveWithSliding(
      this.player.position.x,
      this.player.position.z,
      toDestination.x * step,
      toDestination.y * step
    );

    if (moved.x === this.player.position.x && moved.z === this.player.position.z) {
      this.path = [];
      return;
    }

    this.player.position.x = moved.x;
    this.player.position.z = moved.z;
  }
}
