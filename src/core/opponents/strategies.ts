const movement = `const steps = { north: [0, -1], east: [1, 0], south: [0, 1], west: [-1, 0] };

function isOpen(state, x, y) {
  const row = state.map.cells[y];
  const cell = row ? row[x] : undefined;
  return cell === "floor" || cell === "exit";
}

function openDirections(state) {
  return Object.keys(steps).filter((direction) => {
    const [dx, dy] = steps[direction];
    return isOpen(state, state.self.x + dx, state.self.y + dy);
  });
}

function distanceAfter(state, enemy, direction) {
  const [dx, dy] = steps[direction];
  return Math.abs(state.self.x + dx - enemy.x) + Math.abs(state.self.y + dy - enemy.y);
}
`;

export const PATROL_SOURCE = `// Predictable patrol: walks a fixed square route and strikes whatever wanders next to it.
const legs = ["west", "north", "east", "south"];

function decide(state) {
  const neighbor = state.enemies.find((enemy) => enemy.distance === 1);
  if (neighbor) {
    return { type: "attack", target: neighbor.id };
  }
  const leg = Math.floor(state.turn / 5) % legs.length;
  return { type: "move", direction: legs[leg] };
}
`;

export const CHASER_SOURCE = `// Aggressive chaser: closes the distance to the nearest enemy and attacks on contact.
${movement}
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
`;

export const SURVIVOR_SOURCE = `// Defensive survivor: trades blows only when it is at least as healthy, otherwise backs away.
${movement}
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
`;
