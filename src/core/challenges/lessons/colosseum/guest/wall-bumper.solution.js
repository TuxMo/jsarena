function canEnter(state, direction) {
  const { x, y } = state.self;
  const offsets = {
    east: { x: x + 1, y },
    south: { x, y: y + 1 },
    north: { x, y: y - 1 },
    west: { x: x - 1, y },
  };
  const target = offsets[direction];
  const cell = state.map.cells[target.y]?.[target.x];
  return cell === "floor" || cell === "exit";
}

function decide(state) {
  const exitX = state.map.width - 1;

  if (state.self.x < exitX && canEnter(state, "east")) {
    return { type: "move", direction: "east" };
  }
  if (canEnter(state, "south")) {
    return { type: "move", direction: "south" };
  }
  return { type: "move", direction: "east" };
}
