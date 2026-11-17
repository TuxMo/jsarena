const TRAPS = [{ x: 1, y: 0 }];

function isTrap(x, y) {
  return TRAPS.some((trap) => trap.x === x && trap.y === y);
}

function decide(state) {
  const { x, y } = state.self;
  const eastX = x + 1;
  const canEast = eastX < state.map.width && !isTrap(eastX, y);

  if (canEast) {
    return { type: "move", direction: "east" };
  }
  return { type: "move", direction: "south" };
}
