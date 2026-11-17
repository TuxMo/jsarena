// The monster navigates toward the exit by comparing X and Y coordinates.
// Why does it get stuck forever bumping into the barrier?

function decide(state) {
  const exitX = state.map.width - 1;

  if (state.self.x < exitX) {
    return { type: "move", direction: "east" };
  }
  return { type: "move", direction: "south" };
}
