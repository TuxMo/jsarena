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

function hashPosition(state) {
  const { x, y } = state.self;
  const cells = state.map.cells;
  const dummies = state.map.dummies || [];
  const dummyStr = dummies.map(d => `${d.x},${d.y}`).sort().join(";");
  const boardStr = cells.map(row => row.join("")).join("|");
  return `${boardStr}|${x},${y}|${dummyStr}`;
}

class OpeningBook {
  constructor() {
    this.book = new Map();
    this.maxDepth = 15;
  }
  
  getMove(positionHash) {
    const entry = this.book.get(positionHash);
    if (!entry || entry.moves.length === 0) return null;
    
    let bestMove = null, bestWinRate = -1;
    for (const move of entry.moves) {
      const wr = move.games > 0 ? move.wins / move.games : 0.5;
      if (wr > bestWinRate) { bestWinRate = wr; bestMove = move; }
    }
    return bestMove ? bestMove.dir : null;
  }
  
  recordMove(positionHash, dir, won) {
    let entry = this.book.get(positionHash);
    if (!entry) {
      entry = { moves: [], totalGames: 0 };
      this.book.set(positionHash, entry);
    }
    
    let moveEntry = entry.moves.find(m => m.dir === dir);
    if (!moveEntry) {
      moveEntry = { dir, games: 0, wins: 0 };
      entry.moves.push(moveEntry);
    }
    
    moveEntry.games++;
    if (won) moveEntry.wins++;
    entry.totalGames++;
  }
  
  getSize() {
    return this.book.size;
  }
}

const openingBook = new OpeningBook();
let botState = { path: [], pathIndex: 0, moveHistory: [], gameHash: null };

function decide(state) {
  const { x, y } = state.self;
  const cells = state.map.cells;
  
  botState.moveHistory.push(hashPosition(state));
  
  if (botState.moveHistory.length <= openingBook.maxDepth) {
    const posHash = botState.moveHistory[botState.moveHistory.length - 1];
    const bookMove = openingBook.getMove(posHash);
    if (bookMove) {
      return { type: "move", direction: bookMove };
    }
  }
  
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
  
  if (state.map.finished && botState.moveHistory.length > 0) {
    const won = state.map.heroAtExit;
    for (let i = 0; i < Math.min(botState.moveHistory.length, openingBook.maxDepth); i++) {
      if (i + 1 < botState.moveHistory.length) {
        const fromHash = botState.moveHistory[i];
        const toHash = botState.moveHistory[i + 1];
        const dir = hashToDir(fromHash, toHash);
        if (dir) openingBook.recordMove(fromHash, dir, won);
      }
    }
    botState = { path: [], pathIndex: 0, moveHistory: [], gameHash: null };
  }
  
  return action;
}

function hashToDir(fromHash, toHash) {
  const fromParts = fromHash.split("|");
  const toParts = toHash.split("|");
  const fromPos = fromParts[fromParts.length - 2];
  const toPos = toParts[toParts.length - 2];
  const [fx, fy] = fromPos.split(",").map(Number);
  const [tx, ty] = toPos.split(",").map(Number);
  const dx = tx - fx, dy = ty - fy;
  if (dx === 1) return "east";
  if (dx === -1) return "west";
  if (dy === 1) return "south";
  if (dy === -1) return "north";
  return null;
}