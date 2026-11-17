// The homunculus walks east and turns south at the midpoint of the hall.
// Why does it walk straight past the doorway and into the trap at the end?

function decide(state) {
  const midpoint = state.map.width / 2;

  if (state.self.x === midpoint) {
    return { type: "move", direction: "south" };
  }
  return { type: "move", direction: "east" };
}
