import * as THREE from 'three';
import { GameLoop } from './GameLoop';
import { Input } from './Input';
import { loadTileMap, TILE_EMPTY, TILE_NPC, TILE_OBSTACLE, tileType, type TileMapData } from './MapData';
import { findPathAStar, type GridPoint } from './Pathfinding';
import {
  createRectTileCollider,
  type CollisionMask,
  type RectTileCollider,
  type RectHitbox,
} from './Collision';
import type { IPathController } from './Controller';
import { PlayerController } from './PlayerController';
import { NPC } from './data/in_world/NPC';
import { IN_WORLD_SERVICES } from './service/InstanceDataService';
import CONFIGURATION from './../Config';
import { InstanciedSave } from './types/InstanciedSave';
import { InstanciedHero } from './types/InstanciedHero';

const DEFAULT_PLAYER_COLLISION_MASK: CollisionMask = {
  obstacles: true,
  npcs: true,
};

const DEFAULT_PLAYER_HITBOX: RectHitbox = {
  halfX: 0.40,
  halfZ: 0.40,
};

const DEFAULT_PLAYER_SPEED = 8;

interface NPCTile {
  npcData: NPC;
  x: number;
  y: number;
}

export interface NPCInteractionEvent {
  npcData: NPC;
  npcTileX: number;
  npcTileY: number;
  playerTileX: number;
  playerTileY: number;
}

/**
 * Runtime debug values published by the engine.
 */
export interface EngineDebugState {
  fps: number;
  playerX: number;
  playerZ: number;
  tileX: number;
  tileY: number;
  pathLength: number;
}

/**
 * Configuration options required to boot the isometric engine.
 */
export interface IsoEngineOptions {
  mount: HTMLElement;
  onDebug?: (state: EngineDebugState) => void;
  onNPCInteract?: (event: NPCInteractionEvent) => void;
  mapUrl?: string;
  movement?: {
    speed?: number;
    hitbox?: RectHitbox;
    collisionMask?: Partial<CollisionMask>;
  };
  controls?: {
    keyboardMove?: boolean;
    clickToMove?: boolean;
  };
  currentSave?: InstanciedSave;
}

/**
 * Minimal isometric world renderer with keyboard movement and click-to-move pathfinding.
 */
export class IsoEngine {
  private readonly mount: HTMLElement;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera: THREE.PerspectiveCamera;
  private readonly player: THREE.Mesh<THREE.BoxGeometry, THREE.MeshStandardMaterial>;
  private readonly input = new Input(window);
  private readonly loop = new GameLoop();
  private readonly onDebug?: (state: EngineDebugState) => void;
  private readonly onNPCInteract?: (event: NPCInteractionEvent) => void;
  private readonly map: TileMapData;
  private readonly raycaster = new THREE.Raycaster();
  private readonly pointer = new THREE.Vector2();
  private readonly cameraOffset = new THREE.Vector3(0, 6, 12);
  private readonly cameraLookTarget = new THREE.Vector3();
  private readonly cameraDesiredPosition = new THREE.Vector3();
  private readonly playerSpeed: number;
  private readonly playerCollider: RectTileCollider;
  private readonly playerController: IPathController;
  private readonly keyboardMoveEnabled: boolean;
  private readonly clickToMoveEnabled: boolean;
  private readonly interactionKey: string;
  private readonly playerHitbox: RectHitbox;
  private readonly npcTiles: NPCTile[] = [];
  private readonly loader = new THREE.TextureLoader();
  
  private currentSave?: InstanciedSave;
  private wasInteractionKeyDown = false;
  private fpsFrameCount = 0;
  private fpsTimeAccumulator = 0;
  private fps = 0;
  private loadingProgress = 0;

  /**
   * Creates and initializes an engine instance from options.
   *
   * @param options Engine mount point, map URL, and optional debug callback.
   */
  static async create(options: IsoEngineOptions): Promise<IsoEngine> {
      const map = await loadTileMap(options.currentSave?.CurrentMapPath ?? '/maps/main-map.json');
      return new IsoEngine(options, map);
  }

  /**
   * Builds renderer state, scene content, and starts the main loop.
   */
  private constructor(options: IsoEngineOptions, map: TileMapData) {
    this.mount = options.mount;
    this.onDebug = options.onDebug;
    this.onNPCInteract = options.onNPCInteract;
    this.map = map;
    this.currentSave = options.currentSave;

    this.playerSpeed = options.movement?.speed ?? DEFAULT_PLAYER_SPEED;
    this.keyboardMoveEnabled = options.controls?.keyboardMove ?? true;
    this.clickToMoveEnabled = options.controls?.clickToMove ?? true;
    this.interactionKey = CONFIGURATION.control.interaction;

    const playerHitbox: RectHitbox = {
      halfX: options.movement?.hitbox?.halfX ?? DEFAULT_PLAYER_HITBOX.halfX,
      halfZ: options.movement?.hitbox?.halfZ ?? DEFAULT_PLAYER_HITBOX.halfZ,
    };
    this.playerHitbox = playerHitbox;

    const playerCollisionMask: CollisionMask = {
      obstacles: options.movement?.collisionMask?.obstacles ?? DEFAULT_PLAYER_COLLISION_MASK.obstacles,
      npcs: options.movement?.collisionMask?.npcs ?? DEFAULT_PLAYER_COLLISION_MASK.npcs,
    };

    this.playerCollider = createRectTileCollider({
      map: this.map,
      tileToWorld: (x, y) => this.tileToWorld(x, y),
      worldToTile: (x, z) => this.worldToTile(x, z),
      getTileValue: (x, y) => this.getTileValue(x, y),
      hitbox: playerHitbox,
      mask: playerCollisionMask,
    }, {
      obstacles: IN_WORLD_SERVICES.obstacleService,
      npcs: IN_WORLD_SERVICES.npcService,
      floors: IN_WORLD_SERVICES.floorService,
    });

    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setClearColor('#102027');
    this.mount.appendChild(this.renderer.domElement);

    this.camera = new THREE.PerspectiveCamera(55, 1, 0.1, 200);
    this.camera.position.copy(this.cameraOffset);
    this.camera.lookAt(0, 0, 0);

    this.scene.background = new THREE.Color('#102027');
    this.scene.fog = new THREE.Fog('#102027', 18, 40);

    const ambient = new THREE.AmbientLight('#e0f7fa', 0.55);
    this.scene.add(ambient);

    const sun = new THREE.DirectionalLight('#fffde7', 1.2);
    sun.position.set(8, 14, 8);
    this.scene.add(sun);

    this.buildMapMeshes();

    const currentHero = this.currentSave?.CurrentHero;

    this.loadAllSpritesForHero(currentHero);

    const playerMaterial = new THREE.MeshStandardMaterial({
      transparent: true,
      lightMapIntensity: 0.8,
      map: this.loadColorTexture(currentHero?.frame("idle", "down", 1) ?? '/sprites/heroes/default-idle-down-0.png'),
    });

    this.player = new THREE.Mesh(new THREE.BoxGeometry(this.map.tileSize * 1.2, this.map.tileSize * 1.8, 0), playerMaterial);
    const start = this.tileToWorld(this.currentSave?.position.x ?? 1, this.currentSave?.position.y ?? 1);
    this.player.position.set(start.x, this.map.tileSize * 0.8, start.z);
    this.scene.add(this.player);

    this.playerController = new PlayerController({
      player: this.player,
      input: this.input,
      collider: this.playerCollider,
      speed: this.playerSpeed,
      keyboardMoveEnabled: this.keyboardMoveEnabled,
      tileToWorld: (x, y) => this.tileToWorld(x, y),
    });

    this.handleResize();

    window.addEventListener('resize', this.handleResize);
    this.renderer.domElement.addEventListener('pointerdown', this.onPointerDown);

    this.loop.start(async (delta, elapsed) => {
      this.update(delta, elapsed);
      this.renderer.render(this.scene, this.camera);
      this.publishDebug(delta);
    });
  }

  loadAllSpritesForHero(currentHero: InstanciedHero | undefined) {
    if (currentHero) {
      const directions = ["up", "down", "left", "right"] as const;
      const statuses = ["idle", "walk"] as const;
      for (const status of statuses) {
        for (const direction of directions) {
          const framesCount = currentHero.framesLength(status, direction);
          for (let frameIndex = 0; frameIndex < framesCount; frameIndex++) {
            const framePath = currentHero.frame(status, direction, frameIndex);
            this.loadColorTexture(framePath);
          }
        }
      }
    }
  }

  /**
   * Releases event handlers and GPU resources associated with the engine instance.
   */
  dispose(): void {
    this.loop.stop();
    window.removeEventListener('resize', this.handleResize);
    this.renderer.domElement.removeEventListener('pointerdown', this.onPointerDown);
    this.input.dispose(window);

    this.renderer.dispose();
    this.player.geometry.dispose();
    this.player.material.dispose();

    this.mount.removeChild(this.renderer.domElement);
  }

  /**
   * Advances gameplay state and applies input-driven or path-driven player movement.
   *
   * @param delta Time elapsed since previous frame in seconds.
   * @param elapsed Total running time in seconds.
   */
  private update(delta: number, elapsed: number): void {
    if (CONFIGURATION.general.freezeEngine) { return; }
    if (!CONFIGURATION.general.lockControls) {
      this.playerController.update(delta);
      this.handleNPCInteraction();
    }

    this.player.material.map = this.loadColorTexture(this.currentSave?.CurrentHero?.frame(
      this.playerController.getIsMoving() ? "walk" : "idle",
      this.playerController.getDirection(),
      Math.floor(elapsed * 10)
    ) ?? '/sprites/heroes/default-idle-down-0.png');

    this.updateCameraFollow(delta);
  }

  /**
   * Smoothly follows the player by interpolating camera position and look target.
   *
   * @param delta Time elapsed since previous frame in seconds.
   */
  private updateCameraFollow(delta: number): void {
    this.cameraDesiredPosition.set(
      this.player.position.x + this.cameraOffset.x,
      this.player.position.y + this.cameraOffset.y,
      this.player.position.z + this.cameraOffset.z
    );

    // Exponential smoothing keeps movement stable regardless of framerate.
    const followSpeed = 10;
    const alpha = 1 - Math.exp(-followSpeed * delta);

    this.camera.position.lerp(this.cameraDesiredPosition, alpha);
    this.cameraLookTarget.set(this.player.position.x, this.player.position.y * 0.5, this.player.position.z);
    this.camera.lookAt(this.cameraLookTarget);
  }
  
  private readonly cache: Map<string, THREE.Texture> = new Map();

  private loadColorTexture(path: string): THREE.Texture {
    if (this.cache.has(path)) {
      return this.cache.get(path)!;
    }
    const texture = this.loader.load(path, (event) => {}, (err) => {});
    // texture.colorSpace = THREE.SRGBColorSpace;
    texture.normalized = true;
    this.cache.set(path, texture);
    return texture;
  }

  /**
   * Updates renderer size and camera aspect ratio to fit the mount element.
   */
  private setFloor(world: { x: number; z: number; }, floorId: number): void {
    IN_WORLD_SERVICES.floorService.findById(floorId).then(floorData => {
      const floorGeometry = new THREE.BoxGeometry(this.map.tileSize, 0.2 * this.map.tileSize, this.map.tileSize);
      const floorImageUrl = `/sprites/floors/${floorData.sprite}`;
      if (floorImageUrl) {
        const texture = this.loadColorTexture(floorImageUrl);
        const floorMaterial = new THREE.MeshStandardMaterial({
          roughness: 0.9,
          metalness: 0.03,
          map: texture
        });
        const floorTile = new THREE.Mesh(floorGeometry, floorMaterial);
        floorTile.position.set(world.x, -0.2 * this.map.tileSize, world.z);
        this.scene.add(floorTile);
      }
    });
  }

  /**
   * Spawns an obstacle mesh and registers its tile for collision checks.
   */
  private setObstacle(world: { x: number; z: number; }, obstacleId: number): void {
    IN_WORLD_SERVICES.obstacleService.findById(obstacleId).then(obstacleData => {
      obstacleData.floors.forEach(floorId => this.setFloor(world, floorId));
      const obstacleImageUrl = `/sprites/obstacles/${obstacleData.sprite}`;
      if (obstacleImageUrl) {
        const texture = this.loadColorTexture(obstacleImageUrl);
        const obstacleGeometry = new THREE.BoxGeometry(this.map.tileSize * 0.9, 1.1 * this.map.tileSize, this.map.tileSize * 0.9);
        const obstacleMaterial = new THREE.MeshStandardMaterial({
          // roughness: 0.8,
          // metalness: 0.05,
          map: texture
        });
        const obstacle = new THREE.Mesh(obstacleGeometry, obstacleMaterial);
        obstacle.position.set(world.x, 0.4 * this.map.tileSize, world.z);
        this.scene.add(obstacle);
      }
    });
  }

  /**
   * Spawns an npc mesh and registers its tile for interaction checks.
   */
  private setNPC(world: { x: number; z: number; }, npcId: number, x: number, y: number): void {
    IN_WORLD_SERVICES.npcService.findById(npcId).then(npcData => {
      this.npcTiles.push({ npcData, x, y });
      npcData.floors.forEach(floorId => this.setFloor(world, floorId));
      const npcImageUrl = `/sprites/npcs/${npcData.sprite}`;
      if (npcImageUrl) {
        const texture = this.loadColorTexture(npcImageUrl);
        const npcGeometry = new THREE.BoxGeometry(this.map.tileSize * 1.2, this.map.tileSize * 1.3, 0);
        const npcMaterial = new THREE.MeshStandardMaterial({
          transparent: true,
          roughness: 0.55,
          map: texture
        });
        
        const npc = new THREE.Mesh(npcGeometry, npcMaterial);
        npc.position.set(world.x, 0.55 * this.map.tileSize, world.z);
        this.scene.add(npc);
      }
    });
  }

  /**
   * Builds floor and obstacle meshes from map data.
   */
  private buildMapMeshes(): void {
    for (let y = 0; y < this.map.height; y += 1) {
      for (let x = 0; x < this.map.width; x += 1) {
        const world = this.tileToWorld(x, y);
        const tileValue = this.getTileValue(x, y);
        const type = tileType(tileValue);

        if (type === TILE_OBSTACLE) {
          this.setObstacle(world, tileValue >> 2);
        } else if (type === TILE_NPC) {
          this.setNPC(world, tileValue >> 2, x, y);
        } else if (type === TILE_EMPTY) {
          this.setFloor(world, tileValue >> 2);
        }
      }
    }
  }

  /**
   * Checks interaction input and emits an event when the player interacts with a contacted npc.
   */
  private handleNPCInteraction(): void {
    const interactionKeyDown = this.input.isDown(this.interactionKey);
    const justPressed = interactionKeyDown && !this.wasInteractionKeyDown;

    if (!justPressed) {
      this.wasInteractionKeyDown = interactionKeyDown;
      return;
    }

    const npc = this.findContactNPCTile(0.1);
    if (!npc || !this.onNPCInteract) {
      this.wasInteractionKeyDown = interactionKeyDown;
      return;
    }

    const playerTile = this.worldToTile(this.player.position.x, this.player.position.z);
    this.onNPCInteract({
      npcData: npc.npcData,
      npcTileX: npc.x,
      npcTileY: npc.y,
      playerTileX: playerTile.x,
      playerTileY: playerTile.y,
    });

    this.wasInteractionKeyDown = interactionKeyDown;
  }

  /**
   * Finds an npc tile currently touching (or nearly touching) the player hitbox.
   */
  private findContactNPCTile(maxGap: number): NPCTile | null {
    const playerX = this.player.position.x;
    const playerZ = this.player.position.z;
    const halfNPC = this.map.tileSize * 0.5;

    let closestNPC: NPCTile | null = null;
    let closestGap = Number.POSITIVE_INFINITY;

    for (const npc of this.npcTiles) {
      const world = this.tileToWorld(npc.x, npc.y);
      const gapX = Math.max(Math.abs(playerX - world.x) - (this.playerHitbox.halfX + halfNPC), 0);
      const gapZ = Math.max(Math.abs(playerZ - world.z) - (this.playerHitbox.halfZ + halfNPC), 0);
      const gap = Math.hypot(gapX, gapZ);

      if (gap <= maxGap && gap < closestGap) {
        closestGap = gap;
        closestNPC = npc;
      }
    }

    return closestNPC;
  }

  /**
   * Returns the tile type at map coordinates.
   */
  private getTileValue(x: number, y: number): number {
    return this.map.tiles[y * this.map.width + x];
  }

  /**
   * Converts tile coordinates into centered world coordinates.
   */
  private tileToWorld(x: number, y: number): { x: number; z: number } {
    const halfW = this.map.width * 0.5;
    const halfH = this.map.height * 0.5;

    return {
      x: (x - halfW + 0.5) * this.map.tileSize,
      z: (y - halfH + 0.5) * this.map.tileSize,
    };
  }

  /**
   * Converts world position into tile coordinates.
   */
  private worldToTile(x: number, z: number): GridPoint {
    const halfW = this.map.width * 0.5;
    const halfH = this.map.height * 0.5;

    return {
      x: Math.floor(x / this.map.tileSize + halfW),
      y: Math.floor(z / this.map.tileSize + halfH),
    };
  }

  /**
   * Handles click-to-move by projecting pointer to the ground and computing a path.
   */
  private readonly onPointerDown = (event: PointerEvent): void => {
    if (!this.clickToMoveEnabled) {
      return;
    }

    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this.pointer, this.camera);

    const intersection = new THREE.Vector3();
    const hit = this.raycaster.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), intersection);
    if (!hit) {
      return;
    }

    const to = this.worldToTile(intersection.x, intersection.z);
    if (!this.playerCollider.isTileSafe(to.x, to.y)) {
      return;
    }

    const from = this.worldToTile(this.player.position.x, this.player.position.z);
    const path = findPathAStar(from, to, (x, y) => this.playerCollider.isTileSafe(x, y));

    if (path.length > 1) {
      this.playerController.setPath(path.slice(1));
    }
  };

  /**
   * Updates renderer and camera dimensions to match mount size.
   */
  private readonly handleResize = (): void => {
    const width = this.mount.clientWidth || window.innerWidth;
    const height = this.mount.clientHeight || window.innerHeight;

    this.camera.aspect = width / Math.max(1, height);
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
  };

  /**
   * Publishes debug values at a throttled interval to avoid noisy updates.
   *
   * @param delta Time elapsed since previous frame in seconds.
   */
  private publishDebug(delta: number): void {
    this.fpsFrameCount += 1;
    this.fpsTimeAccumulator += delta;

    if (this.fpsTimeAccumulator < 0.2) {
      return;
    }

    this.fps = Math.round(this.fpsFrameCount / this.fpsTimeAccumulator);
    this.fpsFrameCount = 0;
    this.fpsTimeAccumulator = 0;

    if (this.onDebug) {
      const tile = this.worldToTile(this.player.position.x, this.player.position.z);
      this.onDebug({
        fps: this.fps,
        playerX: this.player.position.x,
        playerZ: this.player.position.z,
        tileX: tile.x,
        tileY: tile.y,
        pathLength: this.playerController.getPathLength(),
      });
    }
  }
}
