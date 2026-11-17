function decide(state) {
  const { x, y } = state.self;
  const cells = state.map.cells;
  const north = cells[y - 1]?.[x];

  if (north === "floor" || north === "exit") {
    return { type: "move", direction: "north" };
  }
  return { type: "move", direction: "east" };
}
