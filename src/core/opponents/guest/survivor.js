// Defensive survivor: trades blows only when it is at least as healthy, otherwise backs away.
function awayScore(state, enemy, direction) {
  const [dx, dy] = steps[direction];
  return dx * (state.self.x - enemy.x) + dy * (state.self.y - enemy.y);
}

function decide(state) {
  const enemy = [...state.enemies].sort((a, b) => a.distance - b.distance)[0];
  if (!enemy) {
    return { type: "wait" };
  }
  const strongEnough = state.self.health >= enemy.health;
  if (enemy.distance === 1 && strongEnough) {
    return { type: "attack", target: enemy.id };
  }
  const options = openDirections(state).sort(
    (a, b) =>
      distanceAfter(state, enemy, b) - distanceAfter(state, enemy, a) ||
      awayScore(state, enemy, b) - awayScore(state, enemy, a),
  );
  const best = options[0];
  if (best && distanceAfter(state, enemy, best) > enemy.distance) {
    return { type: "move", direction: best };
  }
  return enemy.distance === 1 ? { type: "attack", target: enemy.id } : { type: "wait" };
}
