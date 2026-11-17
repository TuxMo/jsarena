// The berserker attacks the first adjacent enemy it sees.
// Why does it fail when striking the innocent bystander?

function decide(state) {
  const target = state.enemies.find((enemy) => enemy.distance === 1);

  if (target) {
    return { type: "attack", target: target.id };
  }
  return { type: "wait" };
}
