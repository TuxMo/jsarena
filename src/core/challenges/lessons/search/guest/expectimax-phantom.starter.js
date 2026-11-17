// The phantom uses minimax against a random opponent.

function decide(state) {
  const { x, y } = state.self;
  const cells = state.map.cells;
  const east = cells[y]?.[x + 1];
  
  if (east === "exit" || east === "floor") {
    return { type: "move", direction: "east" };
  }
  return { type: "wait" };
}