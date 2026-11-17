// FIX: Use let (block-scoped) — each iteration gets its own binding
const directions = ["north", "east", "south", "west"];
const checks = [];

for (let i = 0; i < directions.length; i++) {
  let dir = directions[i];
  checks.push(function(state) {
    return canEnter(state, dir);
  });
}

function canEnter(state, direction) {
  const steps = { north: [0, -1], east: [1, 0], south: [0, 1], west: [-1, 0] };
  const [dx, dy] = steps[direction];
  const row = state.map.cells[state.self.y + dy];
  const cell = row ? row[state.self.x + dx] : undefined;
  return cell === "floor" || cell === "exit";
}

function decide(state) {
  for (let i = 0; i < checks.length; i++) {
    if (checks[i](state)) {
      return { type: "move", direction: directions[i] };
    }
  }
  return { type: "wait" };
}