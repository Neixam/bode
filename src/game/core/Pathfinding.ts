export interface GridPoint {
  x: number;
  y: number;
}

/**
 * Finds a shortest walkable path between two tiles using A* with Manhattan distance.
 */
export function findPathAStar(
  start: GridPoint,
  goal: GridPoint,
  isWalkable: (x: number, y: number) => boolean
): GridPoint[] {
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
      if (!isWalkable(next.x, next.y)) {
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
