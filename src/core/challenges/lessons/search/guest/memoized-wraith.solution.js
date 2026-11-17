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

function hashState(state) {
  const { x, y } = state.self;
  const dummies = state.map.dummies || [];
  const dummyStr = dummies.map(d => `${d.x},${d.y}`).sort().join(";");
  return `${x},${y}|${dummyStr}`;
}

const transpositionTable = new Map();

function minimax(state, depth, isMaximizing, alpha = -Infinity, beta = Infinity) {
  const key = hashState(state);
  const cached = transpositionTable.get(key);
  if (cached && cached.depth >= depth) {
    return cached.value;
  }
  
  if (depth === 0) return evaluate(state);
  
  const moves = getValidMoves(state.map.cells, state.self.x, state.self.y);
  if (moves.length === 0) return evaluate(state);
  
  let best;
  if (isMaximizing) {
    best = -Infinity;
    for (const move of moves) {
      const nextState = simulateMove(state, move);
      const val = minimax(nextState, depth - 1, false, alpha, beta);
      best = Math.max(best, val);
      alpha = Math.max(alpha, best);
      if (beta <= alpha) break;
    }
  } else {
    best = Infinity;
    for (const move of moves) {
      const nextState = simulateMove(state, move);
      const val = minimax(nextState, depth - 1, true, alpha, beta);
      best = Math.min(best, val);
      beta = Math.min(beta, best);
      if (beta <= alpha) break;
    }
  }
  
  transpositionTable.set(key, { depth, value: best });
  return best;
}

function getValidMoves(cells, x, y) {
  const moves = [];
  const h = cells.length;
  const w = cells[0].length;
  for (const { dx, dy, name } of DIRS) {
    const nx = x + dx, ny = y + dy;
    if (nx >= 0 && nx < w && ny >= 0 && ny < h) {
      const cell = cells[ny][nx];
      if (cell !== "wall" && cell !== "trap") {
        moves.push({ x: nx, y: ny, dir: name });
      }
    }
  }
  return moves;
}

function evaluate(state) {
  const { x, y } = state.self;
  const cells = state.map.cells;
  const exit = findExit(cells);
  if (!exit) return 0;
  const dist = Math.abs(x - exit.x) + Math.abs(y - exit.y);
  return -dist;
}

function findExit(cells) {
  for (let y = 0; y < cells.length; y++) {
    for (let x = 0; x < cells[y].length; x++) {
      if (cells[y][x] === "exit") return { x, y };
    }
  }
  return null;
}

function simulateMove(state, move) {
  return {
    self: { x: move.x, y: move.y },
    map: state.map
  };
}

let botState = { path: [], pathIndex: 0 };

function decide(state) {
  const { x, y } = state.self;
  const cells = state.map.cells;
  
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
  
  return action;
}