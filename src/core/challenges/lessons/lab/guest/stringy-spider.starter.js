// The spider wants to advance across the walkway to column 3.
// Why does it stop moving after a single step?

function calculateTarget(currentX, stepDistance) {
  return currentX + stepDistance;
}

function decide(state) {
  const step = "1";
  const nextCol = calculateTarget(state.self.x, step);

  if (nextCol <= 3) {
    return { type: "move", direction: "east" };
  }
  return { type: "wait" };
}
