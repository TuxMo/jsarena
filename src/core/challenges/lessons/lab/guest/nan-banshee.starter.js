// The banshee finds the exit column and calculates the horizontal distance.
// Why does it step south into the trap on the very first turn?

function findExitColumn(cells) {
  for (let y = 0; y < cells.length; y++) {
    const x = cells[y].indexOf("exit");
    if (x !== -1) {
      return x;
    }
  }
  return 0;
}

function decide(state) {
  const exitX = findExitColumn(state.map.cells);
  const dx = state.self.coords?.x - exitX;

  if (dx < 0) {
    return { type: "move", direction: "east" };
  }
  if (dx > 0) {
    return { type: "move", direction: "west" };
  }
  return { type: "move", direction: "south" };
}
