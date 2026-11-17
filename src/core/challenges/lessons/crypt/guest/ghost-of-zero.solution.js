function findExitColumn(cells) {
  for (let y = 0; y < cells.length; y++) {
    const x = cells[y].indexOf("exit");
    if (x !== -1) {
      return x;
    }
  }
  return undefined;
}

function decide(state) {
  const exitCol = findExitColumn(state.map.cells);
  const targetX = exitCol ?? 2;

  if (state.self.x > targetX) {
    return { type: "move", direction: "west" };
  }
  if (state.self.x < targetX) {
    return { type: "move", direction: "east" };
  }
  return { type: "move", direction: "south" };
}
