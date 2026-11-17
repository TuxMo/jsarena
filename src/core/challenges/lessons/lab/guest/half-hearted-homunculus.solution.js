function decide(state) {
  const midpoint = Math.floor(state.map.width / 2);

  if (state.self.x === midpoint) {
    return { type: "move", direction: "south" };
  }
  return { type: "move", direction: "east" };
}
