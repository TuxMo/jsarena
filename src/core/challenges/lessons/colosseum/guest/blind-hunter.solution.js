function decide(state) {
  const reachable = state.enemies.filter((enemy) => enemy.distance === 1);
  const weakest = reachable.sort((a, b) => a.health - b.health || (a.id < b.id ? -1 : 1))[0];

  if (weakest) {
    return { type: "attack", target: weakest.id };
  }
  return { type: "wait" };
}
