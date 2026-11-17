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

function isEndgame(state) {
  const dummies = state.map.dummies || [];
  return dummies.length <= 2;
}

const WIN = 1, LOSS = -1, DRAW = 0, UNKNOWN = 2;

class EndgameTablebase {
  constructor() {
    this.table = new Map();
    this.built = false;
  }
  
  build(state) {
    if (this.built) return;
    const startHash = hashPosition(state);
    this.retrograde(startHash);
    this.built = true;
  }
  
  retrograde(startHash) {
    const positions = new Map();
    const queue = [];
    
    this.generatePositions(startHash, positions, queue);
    
    while (queue.length > 0) {
      const hash = queue.shift();
      const entry = positions.get(hash);
      if (entry.result !== UNKNOWN) continue;
      
      const state = this.hashToState(hash);
      const moves = this.getLegalMoves(state);
      
      if (moves.length === 0) {
        entry.result = state.map.heroAtExit ? WIN : LOSS;
        continue;
      }
      
      let hasUnknown = false;
      let allWin = true;
      
      for (const move of moves) {
        const nextHash = this.moveToHash(hash, move);
        const nextEntry = positions.get(nextHash);
        if (!nextEntry) continue;
        
        if (nextEntry.result === UNKNOWN) {
          hasUnknown = true;
        } else if (nextEntry.result === WIN) {
          allWin = false;
        } else if (nextEntry.result === LOSS) {
          entry.result = WIN;
          entry.bestMove = move;
          entry.distance = nextEntry.distance + 1;
          break;
        }
      }
      
      if (entry.result === UNKNOWN && !hasUnknown && allWin) {
        entry.result = LOSS;
        entry.distance = Math.max(...moves.map(m => {
          const nextEntry = positions.get(this.moveToHash(hash, m));
          return nextEntry ? nextEntry.distance : 0;
        })) + 1;
      }
    }
    
    for (const [hash, entry] of positions) {
      this.table.set(hash, entry);
    }
  }
  
  generatePositions(startHash, positions, queue) {
    const startState = this.hashToState(startHash);
    const stack = [startState];
    const visited = new Set([startHash]);
    
    while (stack.length > 0) {
      const state = stack.pop();
      const hash = hashPosition(state);
      if (!positions.has(hash)) {
        positions.set(hash, { result: UNKNOWN, bestMove: null, distance: 0 });
      }
      
      const moves = this.getLegalMoves(state);
      for (const move of moves) {
        const nextState = this.applyMove(state, move);
        const nextHash = hashPosition(nextState);
        if (!visited.has(nextHash)) {
          visited.add(nextHash);
          stack.push(nextState);
        }
      }
    }
    
    for (const hash of positions.keys()) {
      queue.push(hash);
    }
  }
  
  hashToState(hash) {
    const parts = hash.split("|");
    const boardStr = parts[0];
    const posStr = parts[1];
    const dummyStr = parts[2] || "";
    
    const cells = boardStr.split("|").map(row => row.split(""));
    const [x, y] = posStr.split(",").map(Number);
    const dummies = dummyStr ? dummyStr.split(";").map(p => {
      const [dx, dy] = p.split(",").map(Number);
      return { x: dx, y: dy };
    }) : [];
    
    const exit = findExit(cells);
    const heroAtExit = exit && x === exit.x && y === exit.y;
    
    return { self: { x, y }, map: { cells, dummies, heroAtExit } };
  }
  
  getLegalMoves(state) {
    const { x, y } = state.self;
    const cells = state.map.cells;
    const moves = [];
    for (const { dx, dy, name } of DIRS) {
      const nx = x + dx, ny = y + dy;
      if (nx >= 0 && nx < cells[0].length && ny >= 0 && ny < cells.length) {
        const cell = cells[ny][nx];
        if (cell !== "wall" && cell !== "trap") {
          moves.push({ dir: name, dx, dy });
        }
      }
    }
    return moves;
  }
  
  applyMove(state, move) {
    return {
      self: { x: state.self.x + move.dx, y: state.self.y + move.dy },
      map: state.map
    };
  }
  
  moveToHash(hash, move) {
    const state = this.hashToState(hash);
    const nextState = this.applyMove(state, move);
    return hashPosition(nextState);
  }
  
  probe(state) {
    if (!isEndgame(state)) return null;
    if (!this.built) this.build(state);
    const hash = hashPosition(state);
    return this.table.get(hash) || null;
  }
  
  getBestMove(state) {
    const entry = this.probe(state);
    if (entry && entry.bestMove) {
      return entry.bestMove;
    }
    return null;
  }
}

const tablebase = new EndgameTablebase();
let botState = { path: [], pathIndex: 0 };

function decide(state) {
  const { x, y } = state.self;
  const cells = state.map.cells;
  
  if (isEndgame(state)) {
    const tbMove = tablebase.getBestMove(state);
    if (tbMove) {
      return { type: "move", direction: tbMove.dir };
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
  
  return action;
}