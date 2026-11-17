// The collector searches for the target dummy by ID.
// Why does its attack keep getting rejected?

function decide(state) {
  const target = state.enemies.filter((enemy) => enemy.id === "target-dummy");

  if (target) {
    return { type: "attack", target: target.id };
  }
  return { type: "wait" };
}
