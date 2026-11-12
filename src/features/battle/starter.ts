import { LANGUAGES, type Strategy } from "../../core/contracts/strategy";

const SOURCE = `// A starting strategy: attack anything next to you,
// otherwise walk toward the nearest enemy.
// Try improving it: avoid walls, or back away when your health is low.

function decide(state) {
  const target = state.enemies.find((enemy) => enemy.distance === 1);
  if (target) {
    return { type: "attack", target: target.id };
  }

  const enemy = [...state.enemies].sort((a, b) => a.distance - b.distance)[0];
  if (!enemy) {
    return { type: "wait" };
  }
  if (enemy.x > state.self.x) {
    return { type: "move", direction: "east" };
  }
  if (enemy.x < state.self.x) {
    return { type: "move", direction: "west" };
  }
  if (enemy.y > state.self.y) {
    return { type: "move", direction: "south" };
  }
  return { type: "move", direction: "north" };
}
`;
export const BATTLE_STARTER: Strategy = { language: LANGUAGES.javascript, source: SOURCE };
