import * as THREE from 'three';
import { GameLoop } from './GameLoop';
import { Input } from './Input';

interface GridPoint {
  x: number;
  y: number;
}

interface TileMapData {
  width: number;
  height: number;
  tileSize: number;
  tiles: number[];
}

export interface EngineDebugState {
  fps: number;
  playerX: number;
  playerZ: number;
  tileX: number;
  tileY: number;
  pathLength: number;
}

export interface IsoEngineOptions {
  mount: HTMLElement;
  onDebug?: (state: EngineDebugState) => void;
  mapUrl?: string;
}

export class IsoEngine {
  private readonly mount: HTMLElement;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera: THREE.PerspectiveCamera;
  private readonly player: THREE.Mesh<THREE.BoxGeometry, THREE.MeshStandardMaterial>;
  private readonly input = new Input(window);
  private readonly loop = new GameLoop();
  private readonly onDebug?: (state: EngineDebugState) => void;
  private readonly map: TileMapData;
  private readonly raycaster = new THREE.Raycaster();
  private readonly pointer = new THREE.Vector2();
  private readonly cameraOffset = new THREE.Vector3(0, 6, 12);
  private readonly cameraLookTarget = new THREE.Vector3();
  private readonly cameraDesiredPosition = new THREE.Vector3();

  private path: GridPoint[] = [];

  private fpsFrameCount = 0;
  private fpsTimeAccumulator = 0;
  private fps = 0;

  static async create(options: IsoEngineOptions): Promise<IsoEngine> {
    const map = await IsoEngine.loadMap(options.mapUrl ?? '/maps/main-map.json');
    return new IsoEngine(options, map);
  }

  private constructor(options: IsoEngineOptions, map: TileMapData) {
    this.mount = options.mount;
    this.onDebug = options.onDebug;
    this.map = map;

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

    const playerMaterial = new THREE.MeshStandardMaterial({
      color: '#f4a261',
      roughness: 0.45,
      metalness: 0.12,
    });

    this.player = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.2, 1.2), playerMaterial);
    const start = this.tileToWorld(1, 1);
    this.player.position.set(start.x, 0.6, start.z);
    this.scene.add(this.player);

    this.handleResize();

    window.addEventListener('resize', this.handleResize);
    this.renderer.domElement.addEventListener('pointerdown', this.onPointerDown);

    this.loop.start((delta, elapsed) => {
      this.update(delta, elapsed);
      this.renderer.render(this.scene, this.camera);
      this.publishDebug(delta);
    });
  }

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

  private update(delta: number, elapsed: number): void {
    const moveAxis = new THREE.Vector2();

    if (this.input.isDown('w') || this.input.isDown('arrowup')) {
      moveAxis.y += 1;
    }
    if (this.input.isDown('s') || this.input.isDown('arrowdown')) {
      moveAxis.y -= 1;
    }
    if (this.input.isDown('a') || this.input.isDown('arrowleft')) {
      moveAxis.x -= 1;
    }
    if (this.input.isDown('d') || this.input.isDown('arrowright')) {
      moveAxis.x += 1;
    }

    if (moveAxis.lengthSq() > 0) {
      this.path = [];
    }

    if (moveAxis.lengthSq() > 0) {
      moveAxis.normalize();
      const speed = 8;
      const nextX = this.player.position.x + moveAxis.x * speed * delta;
      const nextZ = this.player.position.z - moveAxis.y * speed * delta;

      const targetTile = this.worldToTile(nextX, nextZ);
      if (this.isWalkable(targetTile.x, targetTile.y)) {
        this.player.position.x = nextX;
        this.player.position.z = nextZ;
      }
    } else if (this.path.length > 0) {
      const nextTile = this.path[0];
      const destination = this.tileToWorld(nextTile.x, nextTile.y);
      const toDestination = new THREE.Vector2(
        destination.x - this.player.position.x,
        destination.z - this.player.position.z
      );

      const distance = toDestination.length();
      const speed = 8;
      const step = speed * delta;

      if (distance <= 0.06 || distance <= step) {
        this.player.position.x = destination.x;
        this.player.position.z = destination.z;
        this.path.shift();
      } else {
        toDestination.normalize();
        this.player.position.x += toDestination.x * step;
        this.player.position.z += toDestination.y * step;
      }
    }

    this.player.rotation.y += delta;
    this.player.position.y = 0.6 + Math.sin(elapsed * 3) * 0.07;

    this.updateCameraFollow(delta);
  }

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

  private buildMapMeshes(): void {
    const floorGeometry = new THREE.BoxGeometry(this.map.tileSize * 0.95, 0.2, this.map.tileSize * 0.95);
    const floorMaterial = new THREE.MeshStandardMaterial({
      color: '#264653',
      roughness: 0.9,
      metalness: 0.03,
    });

    const obstacleGeometry = new THREE.BoxGeometry(this.map.tileSize * 0.9, 1.1, this.map.tileSize * 0.9);
    const obstacleMaterial = new THREE.MeshStandardMaterial({
      color: '#2a9d8f',
      roughness: 0.8,
      metalness: 0.05,
    });

    for (let y = 0; y < this.map.height; y += 1) {
      for (let x = 0; x < this.map.width; x += 1) {
        const world = this.tileToWorld(x, y);

        const floorTile = new THREE.Mesh(floorGeometry, floorMaterial);
        floorTile.position.set(world.x, -0.2, world.z);
        this.scene.add(floorTile);

        if (!this.isWalkable(x, y)) {
          const obstacle = new THREE.Mesh(obstacleGeometry, obstacleMaterial);
          obstacle.position.set(world.x, 0.4, world.z);
          this.scene.add(obstacle);
        }
      }
    }
  }

  private static createFallbackMap(width: number, height: number, tileSize: number): TileMapData {
    const tiles = Array.from({ length: width * height }, () => 0);

    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        const border = x === 0 || y === 0 || x === width - 1 || y === height - 1;
        const column = x % 5 === 0 && y > 3 && y < height - 4;
        const laneBlock = y === Math.floor(height * 0.5) && x > 5 && x < width - 6;

        if (border || column || laneBlock) {
          tiles[y * width + x] = 1;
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
      tiles[door.y * width + door.x] = 0;
    }

    return { width, height, tileSize, tiles };
  }

  private static async loadMap(url: string): Promise<TileMapData> {
    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const raw = (await response.json()) as Partial<TileMapData>;
      return IsoEngine.validateMap(raw);
    } catch (error) {
      // Keep game booting even if external JSON is missing or malformed.
      console.warn('Map loading failed, fallback map will be used.', error);
      return IsoEngine.createFallbackMap(22, 22, 1);
    }
  }

  private static validateMap(raw: Partial<TileMapData>): TileMapData {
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

    const tiles = raw.tiles.map((value) => (Number(value) === 1 ? 1 : 0));

    return {
      width,
      height,
      tileSize,
      tiles,
    };
  }

  private isWalkable(x: number, y: number): boolean {
    if (x < 0 || y < 0 || x >= this.map.width || y >= this.map.height) {
      return false;
    }

    return this.map.tiles[y * this.map.width + x] === 0;
  }

  private tileToWorld(x: number, y: number): { x: number; z: number } {
    const halfW = this.map.width * 0.5;
    const halfH = this.map.height * 0.5;

    return {
      x: (x - halfW + 0.5) * this.map.tileSize,
      z: (y - halfH + 0.5) * this.map.tileSize,
    };
  }

  private worldToTile(x: number, z: number): GridPoint {
    const halfW = this.map.width * 0.5;
    const halfH = this.map.height * 0.5;

    return {
      x: Math.floor(x / this.map.tileSize + halfW),
      y: Math.floor(z / this.map.tileSize + halfH),
    };
  }

  private readonly onPointerDown = (event: PointerEvent): void => {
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
    if (!this.isWalkable(to.x, to.y)) {
      return;
    }

    const from = this.worldToTile(this.player.position.x, this.player.position.z);
    const path = this.findPath(from, to);

    if (path.length > 1) {
      this.path = path.slice(1);
    }
  };

  private findPath(start: GridPoint, goal: GridPoint): GridPoint[] {
    if (start.x === goal.x && start.y === goal.y) {
      return [start];
    }

    const key = (p: GridPoint): string => `${p.x},${p.y}`;
    const parseKey = (value: string): GridPoint => {
      const [x, y] = value.split(',').map(Number);
      return { x, y };
    };

    const heuristic = (a: GridPoint, b: GridPoint): number => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);

    const open = new Set<string>();
    const closed = new Set<string>();
    const cameFrom = new Map<string, string>();
    const gScore = new Map<string, number>();
    const fScore = new Map<string, number>();

    const startKey = key(start);
    open.add(startKey);
    gScore.set(startKey, 0);
    fScore.set(startKey, heuristic(start, goal));

    const dirs: GridPoint[] = [
      { x: 1, y: 0 },
      { x: -1, y: 0 },
      { x: 0, y: 1 },
      { x: 0, y: -1 },
    ];

    while (open.size > 0) {
      let currentKey = '';
      let currentF = Number.POSITIVE_INFINITY;

      open.forEach((candidateKey) => {
        const score = fScore.get(candidateKey) ?? Number.POSITIVE_INFINITY;
        if (score < currentF) {
          currentF = score;
          currentKey = candidateKey;
        }
      });

      if (!currentKey) {
        break;
      }

      const current = parseKey(currentKey);

      open.delete(currentKey);
      closed.add(currentKey);

      if (current.x === goal.x && current.y === goal.y) {
        const path: GridPoint[] = [];
        let trace = currentKey;

        while (trace) {
          path.push(parseKey(trace));
          trace = cameFrom.get(trace) ?? '';
        }

        path.reverse();
        return path;
      }

      for (const dir of dirs) {
        const next: GridPoint = { x: current.x + dir.x, y: current.y + dir.y };
        if (!this.isWalkable(next.x, next.y)) {
          continue;
        }

        const nextKey = key(next);
        if (closed.has(nextKey)) {
          continue;
        }

        const tentativeG = (gScore.get(currentKey) ?? Number.POSITIVE_INFINITY) + 1;
        if (tentativeG < (gScore.get(nextKey) ?? Number.POSITIVE_INFINITY)) {
          cameFrom.set(nextKey, currentKey);
          gScore.set(nextKey, tentativeG);
          fScore.set(nextKey, tentativeG + heuristic(next, goal));
          open.add(nextKey);
        }
      }
    }

    return [start];
  }

  private readonly handleResize = (): void => {
    const width = this.mount.clientWidth || window.innerWidth;
    const height = this.mount.clientHeight || window.innerHeight;

    this.camera.aspect = width / Math.max(1, height);
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
  };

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
        pathLength: this.path.length,
      });
    }
  }
}
