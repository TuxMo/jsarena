// The ghoul wants to strike the weakest adjacent enemy first.
// Why does it attack the tough bystander golem instead of the weak bat?

function decide(state) {
  const adjacent = state.enemies.filter((enemy) => enemy.distance === 1);
  if (adjacent.length === 0) {
    return { type: "wait" };
  }

  const sorted = [...adjacent].sort((a, b) => (String(a.health) < String(b.health) ? -1 : 1));
  const weakest = sorted[0];
  if (weakest) {
    return { type: "attack", target: weakest.id };
  }
  return { type: "wait" };
}
