// The drifter attacks any enemy within 1 step horizontally and vertically.
// Why is its attack rejected when targeting a diagonal enemy?

function decide(state) {
  const enemy = state.enemies[0];
  if (!enemy) {
    return { type: "wait" };
  }

  const dx = Math.abs(enemy.x - state.self.x);
  const dy = Math.abs(enemy.y - state.self.y);

  if (dx <= 1 && dy <= 1) {
    return { type: "attack", target: enemy.id };
  }

  return { type: "move", direction: "east" };
}
