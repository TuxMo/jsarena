class EventEmitter {
  constructor() {
    this.listeners = new Map();
  }
  
  on(event, callback) {
    if (!this.listeners.has(event)) this.listeners.set(event, []);
    this.listeners.get(event).push(callback);
  }
  
  off(event, callback) {
    if (!this.listeners.has(event)) return;
    const callbacks = this.listeners.get(event);
    const idx = callbacks.indexOf(callback);
    if (idx >= 0) callbacks.splice(idx, 1);
  }
  
  emit(event, data) {
    if (!this.listeners.has(event)) return;
    for (const callback of this.listeners.get(event)) {
      try { callback(data); } catch (e) { console.error(e); }
    }
  }
}

const events = new EventEmitter();
events.on("move", d => console.log(`Move: ${d.from} -> ${d.to} (${d.dir})`));
events.on("turnStart", d => console.log(`Turn ${d.turn}`));
events.on("turnEnd", d => console.log(`End turn ${d.turn}`));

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

let botState = { path: [], pathIndex: 0, turn: 0 };

function decide(state) {
  const { x, y } = state.self;
  const cells = state.map.cells;
  
  botState.turn++;
  events.emit("turnStart", { turn: botState.turn, pos: { x, y } });
  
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
    
    events.emit("move", { from: { x, y }, to: next, dir });
    action = { type: "move", direction: dir };
    botState.pathIndex++;
  }
  
  events.emit("turnEnd", { turn: botState.turn, action });
  return action;
}