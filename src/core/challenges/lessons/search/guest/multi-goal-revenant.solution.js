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

function findTargets(cells, char) {
  const targets = [];
  for (let y = 0; y < cells.length; y++) {
    for (let x = 0; x < cells[y].length; x++) {
      if (cells[y][x] === char) targets.push({ x, y });
    }
  }
  return targets;
}

let cachedPath = null;
let pathIndex = 0;
let currentGoal = 0;
let goalOrder = [];

function decide(state) {
  const { x, y } = state.self;
  const cells = state.map.cells;
  
  const orbs = findTargets(cells, "orb");
  const exit = findTargets(cells, "exit")[0];
  const allGoals = [...orbs, exit];
  
  if (allGoals.length === 0) return { type: "wait" };
  
  if (!cachedPath || pathIndex >= cachedPath.length) {
    if (goalOrder.length === 0) {
      goalOrder = solveTSP({ x, y }, allGoals, cells);
      currentGoal = 0;
    }
    if (currentGoal < goalOrder.length) {
      cachedPath = bfs(cells, { x, y }, goalOrder[currentGoal]);
      pathIndex = 0;
    }
  }
  
  if (cachedPath && pathIndex < cachedPath.length) {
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
    
    if (pathIndex >= cachedPath.length) {
      currentGoal++;
    }
    return { type: "move", direction: dir };
  }
  
  if (currentGoal < goalOrder.length) {
    currentGoal++;
    return decide(state);
  }
  return { type: "wait" };
}

function solveTSP(start, goals, cells) {
  const points = [start, ...goals];
  const n = points.length;
  const dist = Array(n).fill(null).map(() => Array(n).fill(Infinity));
  
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const path = bfs(cells, points[i], points[j]);
      dist[i][j] = dist[j][i] = path.length;
    }
  }
  
  const goalIndices = Array.from({ length: goals.length }, (_, i) => i + 1);
  let bestOrder = null;
  let bestCost = Infinity;
  
  function permute(arr, m = []) {
    if (arr.length === 0) {
      let cost = dist[0][m[0]];
      for (let i = 0; i < m.length - 1; i++) {
        cost += dist[m[i]][m[i + 1]];
      }
      if (cost < bestCost) {
        bestCost = cost;
        bestOrder = [...m];
      }
    } else {
      for (let i = 0; i < arr.length; i++) {
        permute(arr.slice(0, i).concat(arr.slice(i + 1)), m.concat(arr[i]));
      }
    }
  }
  
  permute(goalIndices);
  return bestOrder.map(i => points[i]);
}