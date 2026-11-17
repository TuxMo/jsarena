function decide(state) {
  const nearby = state.enemies.filter((enemy) => enemy.distance === 1);
  if (nearby.length === 0) {
    return { type: "move", direction: "east" };
  }

  const target = nearby.reduce((closest, current) =>
    current.health < closest.health ? current : closest
  );

  if (target) {
    return { type: "attack", target: target.id };
  }
  return { type: "move", direction: "east" };
}
