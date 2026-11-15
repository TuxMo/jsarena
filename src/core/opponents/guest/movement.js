const steps = { north: [0, -1], east: [1, 0], south: [0, 1], west: [-1, 0] };

function isOpen(state, x, y) {
  const row = state.map.cells[y];
  const cell = row ? row[x] : undefined;
  return cell === "floor" || cell === "exit";
}

function openDirections(state) {
  return Object.keys(steps).filter((direction) => {
    const [dx, dy] = steps[direction];
    return isOpen(state, state.self.x + dx, state.self.y + dy);
  });
}

function distanceAfter(state, enemy, direction) {
  const [dx, dy] = steps[direction];
  return Math.abs(state.self.x + dx - enemy.x) + Math.abs(state.self.y + dy - enemy.y);
}
