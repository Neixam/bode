# Bode – Isometric RPG Engine

Bode is a browser-based isometric RPG engine built with **React**, **Three.js**, and **TypeScript**. It features tile-based maps, A* pathfinding, sprite-animated characters, NPC interactions (dialogs & battles), and a data-driven architecture where all game content is loaded from JSON files at runtime.

---

## Table of Contents

- [Getting Started](#getting-started)
- [Engine Architecture](#engine-architecture)
  - [High-Level Overview](#high-level-overview)
  - [Game Loop](#game-loop)
  - [Isometric Rendering](#isometric-rendering)
  - [Tile Map System](#tile-map-system)
  - [Collision & Pathfinding](#collision--pathfinding)
  - [Interaction System](#interaction-system)
- [Data Architecture](#data-architecture)
  - [Data Flow Diagram](#data-flow-diagram)
  - [Repository Layer](#repository-layer)
  - [Service Layer](#service-layer)
  - [InstanciedData Pattern](#instancieddata-pattern)
  - [Data Categories](#data-categories)
- [JSON Data Examples](#json-data-examples)
  - [Map File](#map-file)
  - [Hero Definition](#hero-definition)
  - [Tree Schema](#tree-schema)
- [Project Structure](#project-structure)
- [Available Scripts](#available-scripts)

---

## Getting Started

```bash
npm install
npm start
```

Open [http://localhost:3000](http://localhost:3000) to play the game in development mode.

---

## Engine Architecture

### High-Level Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                        React App                                │
│  ┌─────────┐    ┌────────────────┐    ┌───────────────────────┐ │
│  │LoadMenu │    │   Game.tsx     │    │  BattleInterface /    │ │
│  │         │───>│  mounts engine │    │  DialogInterface      │ │
│  └─────────┘    └───────┬────────┘    └───────────────────────┘ │
│                         │                                       │
│  ┌──────────────────────▼──────────────────────────────────┐    │
│  │                   IsoEngine                             │    │
│  │  ┌──────────┐ ┌──────────┐ ┌────────────┐ ┌─────────┐   │    │
│  │  │ GameLoop │ │  Input   │ │ Collision  │ │Pathfind │   │    │
│  │  └──────────┘ └──────────┘ └────────────┘ └─────────┘   │    │
│  │  ┌───────────────┐ ┌────────────────────────────────┐   │    │
│  │  │PlayerControll.│ │   Three.js Scene (renderer)    │   │    │
│  │  └───────────────┘ └────────────────────────────────┘   │    │
│  └─────────────────────────────────────────────────────────┘    │
│                        │                                        │
│  ┌─────────────────────▼───────────────────────────────────┐    │
│  │              InteractionSystem                          │    │
│  │   Resolves NPC contact → Dialog / Battle / Store        │    │
│  └─────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────┘
```

### Game Loop

The `GameLoop` class drives all rendering via `requestAnimationFrame`. Each frame:

1. Computes **delta time** (clamped to 50 ms max to avoid physics spikes on tab-switch).
2. Calls the update callback with `(deltaSeconds, elapsedSeconds)`.
3. The engine updates player position, sprite animation, camera follow, then renders the scene.

### Isometric Rendering

The engine uses **Three.js** with a perspective camera positioned at an offset above and behind the player. Key features:

- **Tiles** are rendered as 3D box geometries with texture maps loaded from sprite images.
- **Floors**, **obstacles**, and **NPCs** are separate mesh types placed on a grid.
- **Player** is a textured plane whose sprite changes based on movement state (`idle`/`walk`) and direction (`up`/`down`/`left`/`right`).
- **Camera** smoothly follows the player using exponential interpolation (lerp).
- **Fog** and ambient/directional lighting create depth.

### Tile Map System

Maps are stored as JSON with a flat `tiles[]` array. Each tile value encodes both type and ID using bit packing:

```
Tile value: [ID bits (30 bits)] [Type bits (2 bits)]

Type encoding:
  00 (0) = TILE_EMPTY  → floor tile
  01 (1) = TILE_OBSTACLE → blocking obstacle
  10 (2) = TILE_NPC → NPC character

Entity ID = tileValue >> 2
Tile Type = tileValue & 0b11
```

**Example:** A tile value of `5` → binary `101` → type = `01` (obstacle), ID = `1`.

### Collision & Pathfinding

- **Collision** uses axis-aligned rectangular hitboxes. The `RectTileCollider` checks overlap between the player's bounding box and obstacle tiles. Movement uses a **wall-sliding** algorithm that allows sliding along blocked axes.
- **Pathfinding** uses **A\*** with Manhattan distance heuristic for grid-based movement (4-directional).
- **Click-to-move** raycasts from the pointer through the camera onto a horizontal plane, then runs A\* from the player's current tile to the destination.

### Interaction System

When the player presses the interaction key (`E` by default) near an NPC:

```
Player presses E → IsoEngine detects NPC in hitbox range
       │
       ▼
NPCInteractionEvent emitted → InteractionSystem.handleNPCInteraction()
       │
       ▼
Resolves NPC's dialogId / battleId / storeId
       │
       ├──▶ Dialog? → Load Dialog data → Show DialogInterface
       ├──▶ Battle? → Load Battle data → Show BattleInterface
       └──▶ Store?  → (TODO)
```

---

## Data Architecture

### Data Flow Diagram

All game data lives in `public/data/` as JSON files and is fetched at runtime through a layered architecture:

```
┌───────────────────────────────────────┐
│       JSON Files (public/data/)       │
│ collectors/ in_world/ systems/ trees/ │
└──────────────────┬────────────────────┘
                   │ fetch()
                   ▼
┌───────────────────────────────────────┐
│        DataRepository<T>              │
│   • Fetches JSON by ID from URL path  │
│   • Caches raw data by path + ID      │
│   • Returns raw JSON-typed objects    │
└──────────────────┬────────────────────┘
                   │
                   ▼
┌───────────────────────────────────────┐
│         DataService<T>                │
│   • Calls repository.findById()       │
│   • Instantiates domain objects       │
│   • Caches instantiated results       │
│   • Handles props-based invalidation  │
└──────────────────┬────────────────────┘
                   │
                   ▼
┌──────────────────────────────────────┐
│     InstanciedData<T, Props, Svc>    │
│  • Domain object (Hero, NPC, etc.)   │
│  • Async loadAll() for nested data   │
│  • Computes derived state (stats)    │
└──────────────────────────────────────┘
```

### Repository Layer

`DataRepository<T>` is a generic class that:

1. Constructs a URL from the base path and entity ID: `/data/{basePath}/{id}.json`
2. Fetches and parses the JSON response.
3. Caches results in a `Map<string, Map<number, T>>` keyed by path and ID.

```typescript
// Example: HeroRepository fetches from /data/collectors/heroes/{id}.json
class HeroRepository extends DataRepository<IHero> {
    constructor() { super('collectors/heroes'); }
}
```

### Service Layer

`DataService<T, Repositories, Props>` sits between repositories and the game logic:

1. Checks its own cache (factoring in `Props` for invalidation).
2. Calls `internFindById()` which fetches raw data via repository, then instantiates a domain object.
3. Caches the fully-loaded domain object.

Services are grouped and frozen as singletons:

| Group | Services |
|-------|----------|
| **COLLECTORS_SERVICES** | MonsterService, ItemService, SkillService, HeroService |
| **IN_WORLD_SERVICES** | FloorService, NPCService, ObstacleService |
| **SYSTEMS_SERVICES** | BattleService, DialogService, SaveService |
| **DATA_SERVICES** | TreeService |

### InstanciedData Pattern

`InstanciedData<T, Props, Services>` is the base class for all domain entities:

```typescript
abstract class InstanciedData<T, Props, Services> {
    // Constructor assigns raw JSON fields
    // loadAll() is called after construction to load nested/related data
    protected abstract loadAll(services: Services): Promise<void>;
}
```

**Example: Hero instantiation flow:**

1. `HeroService.findById(1, { level: 5, experience: 200 })` is called.
2. `HeroRepository` fetches `/data/collectors/heroes/1.json`.
3. A `Hero` instance is created with raw data + props.
4. `Hero.loadAll()` is invoked which:
   - Computes level-scaled statistics from `initialStatistics` + `growthRates`.
   - Loads equipment items via `ItemService`.
   - Loads skills from the skill tree via `TreeService` + `SkillService`.

### Data Categories

| Category | Path | Description |
|----------|------|-------------|
| **collectors/heroes** | `public/data/collectors/heroes/` | Playable hero definitions (stats, sprites, skill trees) |
| **collectors/monsters** | `public/data/collectors/monsters/` | Enemy monster definitions |
| **collectors/items** | `public/data/collectors/items/` | Items (equipment, consumables) |
| **collectors/skills** | `public/data/collectors/skills/` | Active/passive skills |
| **in_world/floors** | `public/data/in_world/floors/` | Floor tile visual definitions |
| **in_world/npcs** | `public/data/in_world/npcs/` | NPC definitions (sprite, dialog/battle links) |
| **in_world/obstacles** | `public/data/in_world/obstacles/` | Obstacle definitions |
| **systems/battles** | `public/data/systems/battles/` | Battle encounter configurations |
| **systems/dialogs** | `public/data/systems/dialogs/` | Dialog scripts |
| **systems/saves** | `public/data/systems/saves/` | Save game state |
| **trees** | `public/data/trees/` | Progression trees (skills, equipment, loots) |

---

## JSON Data Examples

### Map File

Maps are stored in `public/maps/`. Each tile value encodes entity type + ID via bit packing.

```json
{
  "width": 22,
  "height": 22,
  "tileSize": 1,
  "tiles": [
    5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5,
    5, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 5,
    "..."
  ]
}
```

**Decoding examples:**
- `4` → binary `100` → type `00` (floor), ID `1` → floor tile #1
- `5` → binary `101` → type `01` (obstacle), ID `1` → obstacle #1
- `6` → binary `110` → type `10` (NPC), ID `1` → NPC #1
- `9` → binary `1001` → type `01` (obstacle), ID `2` → obstacle #2

### Hero Definition

Located at `public/data/collectors/heroes/1.json`:

```json
{
  "id": 1,
  "name": "Owen",
  "description": "Un jeune aventurier en quête de gloire et de fortune.",
  "inWorldSprite": {
    "idle": [
      { "direction": "down", "frames": ["1.png", "1.png", "1.png", "1.png", "2.png", "3.png", "4.png", "1.png"] },
      { "direction": "up", "frames": ["1.png", "1.png", "1.png", "1.png", "2.png", "3.png", "4.png", "1.png"] }
    ],
    "walk": [
      { "direction": "down", "frames": ["1.png", "2.png", "3.png", "4.png"] },
      { "direction": "up", "frames": ["1.png", "2.png", "3.png", "4.png"] }
    ]
  },
  "battleSprite": "owen.png",
  "initialStatistics": { "health": 100, "attack": 10, "defense": 5, "speed": 7 },
  "growthRates": { "health": 10, "attack": 2, "defense": 1, "speed": 1 },
  "skillsTree": 1,
  "initialEquipment": { "body": 1 }
}
```

Sprites are resolved to paths like `sprites/heroes/Owen/walk/down/2.png`.

### Tree Schema

Trees define progression (skills, equipment, loots). Schema at `public/data/trees/0_scheme.json`:

```json
{
  "id": "number",
  "name": "string",
  "type": "skills | equipment | loots"
}
```

The `type` field drives polymorphic instantiation — the engine dynamically imports the correct tree class (`SkillsTree`, `EquipmentTree`, or `LootsTree`).

---

## Project Structure

```
bode/
├── public/
│   ├── backgrounds/battle/     # Battle scene backgrounds
│   ├── data/
│   │   ├── collectors/         # Heroes, monsters, items, skills JSON
│   │   ├── in_world/           # Floors, NPCs, obstacles JSON
│   │   ├── systems/            # Battles, dialogs, saves JSON
│   │   └── trees/              # Skill/equipment/loot trees JSON
│   ├── maps/                   # Tile map JSON files
│   └── sprites/                # Character & tile sprite images
│       ├── floors/
│       ├── heroes/
│       ├── npcs/
│       └── obstacles/
├── src/
│   ├── components/             # React UI components
│   │   ├── Game/               # Main game viewport & HUD
│   │   ├── BattleInterface/    # Turn-based battle UI
│   │   ├── DialogInterface/    # NPC dialog UI
│   │   └── LoadMenu/           # Save file selection
│   └── game/
│       ├── Config.ts           # Global configuration (controls, debug)
│       ├── core/
│       │   ├── IsoEngine.ts    # Main engine class (Three.js scene)
│       │   ├── GameLoop.ts     # requestAnimationFrame loop
│       │   ├── GameState.ts    # App state enum
│       │   ├── Input.ts        # Keyboard input manager
│       │   ├── MapData.ts      # Map loading & tile encoding
│       │   ├── Pathfinding.ts  # A* algorithm
│       │   ├── Collision.ts    # Rect hitbox collision
│       │   ├── Controller.ts   # Movement controller interface
│       │   ├── PlayerController.ts # Player movement logic
│       │   ├── data/           # Domain model classes
│       │   ├── repositories/   # Data fetching layer
│       │   ├── service/        # Service layer (caching + instantiation)
│       │   └── types/          # Shared type definitions
│       └── systems/
│           └── InteractionSystem.ts  # NPC interaction routing
├── package.json
└── tsconfig.json
```

---

## Available Scripts

| Command | Description |
|---------|-------------|
| `npm start` | Run in development mode at [localhost:3000](http://localhost:3000) |
| `npm test` | Launch test runner in watch mode |
| `npm run build` | Production build to `build/` folder |
| `npm run eject` | Eject CRA configuration (one-way) |
