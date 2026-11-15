// Aggressive chaser: closes the distance to the nearest enemy and attacks on contact.
function decide(state) {
  const enemy = [...state.enemies].sort((a, b) => a.distance - b.distance)[0];
  if (!enemy) {
    return { type: "wait" };
  }
  if (enemy.distance === 1) {
    return { type: "attack", target: enemy.id };
  }
  const options = openDirections(state).sort(
    (a, b) => distanceAfter(state, enemy, a) - distanceAfter(state, enemy, b),
  );
  return options.length > 0 ? { type: "move", direction: options[0] } : { type: "wait" };
}
