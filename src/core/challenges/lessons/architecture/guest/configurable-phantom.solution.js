const CONFIG = {
  aggression: 0.7,
  riskTolerance: 0.3,
  explorationRate: 0.1,
  pathReplanInterval: 10,
  maxSearchDepth: 5
};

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

function evaluateRisk(cells, x, y) {
  let risk = 0;
  for (const { dx, dy } of DIRS) {
    const nx = x + dx, ny = y + dy;
    if (nx >= 0 && nx < cells[0].length && ny >= 0 && ny < cells.length) {
      const cell = cells[ny][nx];
      if (cell === "trap") risk += 1;
      if (cell === "dummy") risk += 2;
    }
  }
  return risk;
}

let botState = { path: [], pathIndex: 0, stepsSinceReplan: 0 };

function decide(state) {
  const { x, y } = state.self;
  const cells = state.map.cells;
  
  botState.stepsSinceReplan++;
  
  if (botState.path.length === 0 || botState.stepsSinceReplan >= CONFIG.pathReplanInterval) {
    const exit = findExit(cells);
    if (exit) {
      botState.path = bfs(cells, { x, y }, exit);
      botState.pathIndex = 0;
      botState.stepsSinceReplan = 0;
    }
  }
  
  if (botState.pathIndex < botState.path.length) {
    const next = botState.path[botState.pathIndex];
    const dx = next.x - x;
    const dy = next.y - y;
    let dir;
    if (dx === 1) dir = "east";
    else if (dx === -1) dir = "west";
    else if (dy === 1) dir = "south";
    else if (dy === -1) dir = "north";
    else dir = "wait";
    
    const risk = evaluateRisk(cells, next.x, next.y);
    if (risk > CONFIG.riskTolerance && Math.random() < CONFIG.explorationRate) {
      const safeMoves = DIRS.filter(d => {
        const nx = x + d.dx, ny = y + d.dy;
        return nx >= 0 && nx < cells[0].length && ny >= 0 && ny < cells.length &&
               cells[ny][nx] !== "wall" && cells[ny][nx] !== "trap";
      });
      if (safeMoves.length > 0) {
        const move = safeMoves[Math.floor(Math.random() * safeMoves.length)];
        return { type: "move", direction: move.name };
      }
    }
    
    botState.pathIndex++;
    return { type: "move", direction: dir };
  }
  
  return { type: "wait" };
}