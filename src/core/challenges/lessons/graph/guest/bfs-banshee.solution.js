const DIRS = [
  { dx: 0, dy: -1, name: "north" },
  { dx: 1, dy: 0, name: "east" },
  { dx: 0, dy: 1, name: "south" },
  { dx: -1, dy: 0, name: "west" }
];

function bfs(cells, start, goal) {
  const h = cells.length;
  const w = cells[0].length;
  const queue = [start];
  const visited = new Set([`${start.x},${start.y}`]);
  const parent = new Map();
  
  while (queue.length > 0) {
    const { x, y } = queue.shift();
    if (x === goal.x && y === goal.y) {
      const path = [];
      let cur = { x, y };
      while (parent.has(`${cur.x},${cur.y}`)) {
        path.unshift(cur);
        cur = parent.get(`${cur.x},${cur.y}`);
      }
      return path;
    }
    for (const { dx, dy } of DIRS) {
      const nx = x + dx, ny = y + dy;
      if (nx >= 0 && nx < w && ny >= 0 && ny < h) {
        const cell = cells[ny][nx];
        if (cell !== "wall" && cell !== "trap" && !visited.has(`${nx},${ny}`)) {
          visited.add(`${nx},${ny}`);
          parent.set(`${nx},${ny}`, { x, y });
          queue.push({ x: nx, y: ny });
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
    cachedPath = bfs(cells, { x, y }, exit);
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