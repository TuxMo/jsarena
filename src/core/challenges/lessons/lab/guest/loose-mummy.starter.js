// The mummy checks whether a cell is in its list of safe terrain.
// Why does it step into traps while refusing to walk on floor?

const SAFE = ["floor", "exit"];

function isSafe(cell) {
  if (SAFE.indexOf(cell) == false) {
    return false;
  }
  return true;
}

function decide(state) {
  const { x, y } = state.self;
  const east = state.map.cells[y]?.[x + 1];

  if (isSafe(east)) {
    return { type: "move", direction: "east" };
  }
  return { type: "move", direction: "south" };
}
