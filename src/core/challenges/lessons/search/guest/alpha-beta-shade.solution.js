const DIRS = [
  { dx: 0, dy: -1, name: "north" },
  { dx: 1, dy: 0, name: "east" },
  { dx: 0, dy: 1, name: "south" },
  { dx: -1, dy: 0, name: "west" }
];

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

function alphabeta(state, depth, alpha, beta, isMaximizing) {
  if (depth === 0) return evaluate(state);
  
  const moves = getValidMoves(state.map.cells, state.self.x, state.self.y);
  if (moves.length === 0) return evaluate(state);
  
  if (isMaximizing) {
    let best = -Infinity;
    for (const move of moves) {
      const nextState = simulateMove(state, move);
      const val = alphabeta(nextState, depth - 1, alpha, beta, false);
      best = Math.max(best, val);
      alpha = Math.max(alpha, best);
      if (beta <= alpha) break;
    }
    return best;
  } else {
    let best = Infinity;
    for (const move of moves) {
      const nextState = simulateMove(state, move);
      const val = alphabeta(nextState, depth - 1, alpha, beta, true);
      best = Math.min(best, val);
      beta = Math.min(beta, best);
      if (beta <= alpha) break;
    }
    return best;
  }
}

function simulateMove(state, move) {
  return {
    self: { x: move.x, y: move.y },
    map: state.map
  };
}

let bestMove = null;

function decide(state) {
  const moves = getValidMoves(state.map.cells, state.self.x, state.self.y);
  if (moves.length === 0) return { type: "wait" };
  
  let bestVal = -Infinity;
  bestMove = moves[0];
  let alpha = -Infinity;
  const beta = Infinity;
  
  for (const move of moves) {
    const nextState = simulateMove(state, move);
    const val = alphabeta(nextState, 5, alpha, beta, false);
    if (val > bestVal) {
      bestVal = val;
      bestMove = move;
    }
    alpha = Math.max(alpha, bestVal);
  }
  
  return { type: "move", direction: bestMove.dir };
}