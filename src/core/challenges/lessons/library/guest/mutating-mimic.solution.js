function decide(state) {
  const path = ["east", "south"];
  const reversed = [...path].reverse();

  return { type: "move", direction: path[0] };
}
