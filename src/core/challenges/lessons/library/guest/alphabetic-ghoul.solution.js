function decide(state) {
  const adjacent = state.enemies.filter((enemy) => enemy.distance === 1);
  if (adjacent.length === 0) {
    return { type: "wait" };
  }

  const weakest = [...adjacent].sort((a, b) => a.health - b.health)[0];
  if (weakest) {
    return { type: "attack", target: weakest.id };
  }
  return { type: "wait" };
}
