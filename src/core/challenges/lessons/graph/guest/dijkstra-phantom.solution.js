const DIRS = [
  { dx: 0, dy: -1, name: "north" },
  { dx: 1, dy: 0, name: "east" },
  { dx: 0, dy: 1, name: "south" },
  { dx: -1, dy: 0, name: "west" }
];

function cellCost(cell) {
  if (cell === "floor") return 1;
  if (cell === "exit") return 1;
  if (cell === "mud") return 3;
  if (cell === "water") return 5;
  return Infinity;
}

function dijkstra(cells, start, goal) {
  const h = cells.length;
  const w = cells[0].length;
  const dist = new Map();
  const parent = new Map();
  const pq = [{ x: start.x, y: start.y, cost: 0 }];
  
  dist.set(`${start.x},${start.y}`, 0);
  
  while (pq.length > 0) {
    pq.sort((a, b) => a.cost - b.cost);
    const cur = pq.shift();
    const key = `${cur.x},${cur.y}`;
    
    if (cur.cost > dist.get(key)) continue;
    if (cur.x === goal.x && cur.y === goal.y) {
      const path = [];
      let p = { x: cur.x, y: cur.y };
      while (parent.has(`${p.x},${p.y}`)) {
        path.unshift(p);
        p = parent.get(`${p.x},${p.y}`);
      }
      return path;
    }
    
    for (const { dx, dy } of DIRS) {
      const nx = cur.x + dx, ny = cur.y + dy;
      if (nx >= 0 && nx < w && ny >= 0 && ny < h) {
        const cost = cellCost(cells[ny][nx]);
        if (cost === Infinity) continue;
        const nkey = `${nx},${ny}`;
        const ncost = cur.cost + cost;
        if (!dist.has(nkey) || ncost < dist.get(nkey)) {
          dist.set(nkey, ncost);
          parent.set(nkey, { x: cur.x, y: cur.y });
          pq.push({ x: nx, y: ny, cost: ncost });
        }
      }
    }
  }
  return [];
}

let cachedPath = null;
let pathIndex = 0;

function decide(state) {
  const { x, y } = state.self;
  const cells = state.map.cells;
  
  const exit = findExit(cells);
  if (!exit) return { type: "wait" };
  
  if (!cachedPath || pathIndex >= cachedPath.length) {
    cachedPath = dijkstra(cells, { x, y }, exit);
    pathIndex = 0;
  }
  
  if (pathIndex < cachedPath.length) {
    const next = cachedPath[pathIndex];
    const dx = next.x - x;
    const dy = next.y - y;
    let dir;
    if (dx === 1) dir = "east";
    else if (dx === -1) dir = "west";
    else if (dy === 1) dir = "south";
    else if (dy === -1) dir = "north";
    else dir = "wait";
    pathIndex++;
    return { type: "move", direction: dir };
  }
  return { type: "wait" };
}

function findExit(cells) {
  for (let y = 0; y < cells.length; y++) {
    for (let x = 0; x < cells[y].length; x++) {
      if (cells[y][x] === "exit") return { x, y };
    }
  }
  return null;
}