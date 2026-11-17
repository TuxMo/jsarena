function decide(state) {
  const target = state.enemies.find((enemy) => enemy.id === "target-dummy");

  if (target) {
    return { type: "attack", target: target.id };
  }
  return { type: "wait" };
}
