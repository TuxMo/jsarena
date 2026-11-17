const SAFE = ["floor", "exit"];

function isSafe(cell) {
  return SAFE.includes(cell);
}

function decide(state) {
  const { x, y } = state.self;
  const east = state.map.cells[y]?.[x + 1];

  if (isSafe(east)) {
    return { type: "move", direction: "east" };
  }
  return { type: "move", direction: "south" };
}
