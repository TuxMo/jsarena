// The skeleton walks east until something blocks it, then turns south.
// It keeps stepping into traps. Find out why.

function isOpen(cell) {
  return cell !== "wall";
}

function decide(state) {
  const { x, y } = state.self;
  const cells = state.map.cells;
  const east = cells[y][x + 1];
  const south = cells[y + 1] ? cells[y + 1][x] : undefined;

  if (isOpen(east)) {
    return { type: "move", direction: "east" };
  }
  if (isOpen(south)) {
    return { type: "move", direction: "south" };
  }
  return { type: "wait" };
}
