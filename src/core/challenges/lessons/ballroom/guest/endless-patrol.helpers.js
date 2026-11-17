const route = ["east", "south"];

const steps = { east: [1, 0], south: [0, 1] };

function canEnter(state, direction) {
  const [dx, dy] = steps[direction];
  const row = state.map.cells[state.self.y + dy];
  const cell = row ? row[state.self.x + dx] : undefined;
  return cell === "floor" || cell === "exit";
}
