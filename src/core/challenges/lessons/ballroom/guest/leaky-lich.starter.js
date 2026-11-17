// The lich seeks the weakest adjacent enemy to strike.
// Why does it crash immediately on turn 1 when no enemy is nearby?

function decide(state) {
  const nearby = state.enemies.filter((enemy) => enemy.distance === 1);

  const target = nearby.reduce((closest, current) =>
    current.health < closest.health ? current : closest
  );

  if (target) {
    return { type: "attack", target: target.id };
  }
  return { type: "move", direction: "east" };
}
