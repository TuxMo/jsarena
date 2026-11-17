function decide(state) {
  const step = state.turn;

  if (step % 2 === 0) {
    return { type: "move", direction: "east" };
  }
  return { type: "move", direction: "south" };
}
