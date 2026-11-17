const DIRS = [
  { dx: 0, dy: -1, name: "north" },
  { dx: 1, dy: 0, name: "east" },
  { dx: 0, dy: 1, name: "south" },
  { dx: -1, dy: 0, name: "west" }
];

function findExit(cells) {
  for (let y = 0; y < cells.length; y++) {
    for (let x = 0; x < cells[y].length; x++) {
      if (cells[y][x] === "exit") return { x, y };
    }
  }
  return null;
}

function bfs(cells, start, goal) {
  const h = cells.length, w = cells[0].length;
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

let timeCounter = 0;

class TimeManager {
  constructor(totalMs = 30000, expectedMoves = 50) {
    this.total = totalMs; this.used = 0; this.moves = 0; this.expected = expectedMoves;
    this.reserve = totalMs * 0.1;
  }
  
  budget() {
    const rem = this.total - this.used - this.reserve;
    const left = Math.max(1, this.expected - this.moves);
    return Math.max(5, Math.min(this.total * 0.15, rem / left));
  }
  
  record(t) { this.used += t; this.moves++; }
  critical() { return this.total - this.used < (this.expected - this.moves) * 10; }
}

const timeManager = new TimeManager(30000, 50);

let botState = { path: [], pathIndex: 0 };

function decide(state) {
  timeCounter++;
  const { x, y } = state.self;
  const cells = state.map.cells;
  
  const budget = timeManager.budget();
  const critical = timeManager.critical();
  
  if (botState.path.length === 0) {
    const exit = findExit(cells);
    if (exit) {
      botState.path = bfs(cells, { x, y }, exit);
      botState.pathIndex = 0;
    }
  }
  
  let action = { type: "wait" };
  if (botState.pathIndex < botState.path.length) {
    const next = botState.path[botState.pathIndex];
    const dx = next.x - x, dy = next.y - y;
    let dir;
    if (dx === 1) dir = "east";
    else if (dx === -1) dir = "west";
    else if (dy === 1) dir = "south";
    else if (dy === -1) dir = "north";
    else dir = "wait";
    action = { type: "move", direction: dir };
    botState.pathIndex++;
  }
  
  timeManager.record(1);
  
  return action;
}