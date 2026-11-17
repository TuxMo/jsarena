function decide(state) {
  const enemy = state.enemies[0];
  if (!enemy) {
    return { type: "wait" };
  }

  if (enemy.distance === 1) {
    return { type: "attack", target: enemy.id };
  }

  if (enemy.x > state.self.x) {
    return { type: "move", direction: "east" };
  }
  return { type: "move", direction: "south" };
}
