// Predictable patrol: walks a fixed square route and strikes whatever wanders next to it.
const legs = ["west", "north", "east", "south"];

function decide(state) {
  const neighbor = state.enemies.find((enemy) => enemy.distance === 1);
  if (neighbor) {
    return { type: "attack", target: neighbor.id };
  }
  const leg = Math.floor(state.turn / 5) % legs.length;
  return { type: "move", direction: legs[leg] };
}
