import { LANGUAGES } from "../../contracts/strategy";
import { type Challenge, OBJECTIVE_KINDS } from "../types";

const helpers = `const route = ["east", "south"];

const steps = { east: [1, 0], south: [0, 1] };

function canEnter(state, direction) {
  const [dx, dy] = steps[direction];
  const row = state.map.cells[state.self.y + dy];
  const cell = row ? row[state.self.x + dx] : undefined;
  return cell === "floor" || cell === "exit";
}
`;

const starter = `// This patrol tries each direction on its route in order.
// It walks a few steps, then freezes. Find out why.

${helpers}
function decide(state) {
  let index = 0;
  while (index < route.length) {
    const direction = route[index];
    if (canEnter(state, direction)) {
      return { type: "move", direction };
    }
  }
  return { type: "wait" };
}
`;

const solution = `${helpers}
function decide(state) {
  let index = 0;
  while (index < route.length) {
    const direction = route[index];
    if (canEnter(state, direction)) {
      return { type: "move", direction };
    }
    index += 1;
  }
  return { type: "wait" };
}
`;

export const endlessPatrol: Challenge = {
  id: "endless-patrol",
  version: 1,
  title: "The Endless Patrol",
  concept: "Loops that never make progress",
  goal: "Follow the route to the exit, and wait calmly when the way is blocked.",
  variants: [
    {
      language: LANGUAGES.javascript,
      briefing:
        "This patrol checks each direction on its route until one is open. It works until the first wall. Run it, see where it stops answering, then make the loop finish.",
      starter,
      solution,
      hints: [
        "The patrol freezes on the turn where east is blocked. What happens to the loop on that turn?",
        "A while loop ends only when its condition becomes false. Does anything inside this loop ever change index?",
        "Move on to the next direction when the current one is blocked: add index += 1; after the if block.",
      ],
      explanation:
        "When east was blocked, the loop checked east again and again, because index never changed. The loop condition could never become false. Every loop needs something that moves it toward its exit. Here, advancing index lets the patrol try south, and return a wait when nothing is open.",
    },
  ],
  fixtures: [
    {
      id: "corridor",
      title: "The corridor",
      board: ["...#", "##..", "##.E"],
      hero: { x: 0, y: 0 },
      dummies: [],
      objective: { kind: OBJECTIVE_KINDS.reachExit },
      roundCap: 12,
    },
    {
      id: "boxed-in",
      title: "Boxed in",
      board: [".#", "#."],
      hero: { x: 0, y: 0 },
      dummies: [],
      objective: { kind: OBJECTIVE_KINDS.stayResponsive },
      roundCap: 4,
    },
    {
      id: "staircase",
      title: "The staircase",
      board: [".#..", "..#.", "#...", "##.E"],
      hero: { x: 0, y: 0 },
      dummies: [],
      objective: { kind: OBJECTIVE_KINDS.reachExit },
      roundCap: 12,
    },
  ],
};
