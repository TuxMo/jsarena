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

function evaluate(state, exit) {
  const { x, y } = state.self;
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

function expectimax(state, depth, isMaximizing, exit) {
  if (depth === 0) return evaluate(state, exit);

  const moves = getValidMoves(state.map.cells, state.self.x, state.self.y);
  if (moves.length === 0) return evaluate(state, exit);

  if (isMaximizing) {
    let best = -Infinity;
    for (const move of moves) {
      const nextState = simulateMove(state, move);
      const val = expectimax(nextState, depth - 1, false, exit);
      best = Math.max(best, val);
    }
    return best;
  } else {
    let sum = 0;
    for (const move of moves) {
      const nextState = simulateMove(state, move);
      const val = expectimax(nextState, depth - 1, true, exit);
      sum += val;
    }
    return sum / moves.length;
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

  const exit = findExit(state.map.cells);
  let bestVal = -Infinity;
  bestMove = moves[0];

  for (const move of moves) {
    const nextState = simulateMove(state, move);
    const val = expectimax(nextState, 4, false, exit);
    if (val > bestVal) {
      bestVal = val;
      bestMove = move;
    }
  }

  return { type: "move", direction: bestMove.dir };
}