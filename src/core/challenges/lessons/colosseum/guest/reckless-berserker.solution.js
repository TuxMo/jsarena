function decide(state) {
  const target = state.enemies.find(
    (enemy) => enemy.distance === 1 && enemy.id.startsWith("target-")
  );

  if (target) {
    return { type: "attack", target: target.id };
  }
  return { type: "wait" };
}
