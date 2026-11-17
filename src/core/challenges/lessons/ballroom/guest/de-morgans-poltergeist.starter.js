// The poltergeist checks whether a tile is not a wall or not a trap.
// Why does it float straight into the trap on turn 1?

function isSafe(cell) {
  return cell !== "wall" || cell !== "trap";
}

function decide(state) {
  const { x, y } = state.self;
  const east = state.map.cells[y]?.[x + 1];

  if (isSafe(east)) {
    return { type: "move", direction: "east" };
  }
  return { type: "move", direction: "south" };
}
