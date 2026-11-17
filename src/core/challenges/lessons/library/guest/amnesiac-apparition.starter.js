// The apparition avoids known trap coordinates before moving east.
// Why does it step straight into the trap at (1, 0)?

const TRAPS = [{ x: 1, y: 0 }];

function isTrap(x, y) {
  return TRAPS.includes({ x, y });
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
