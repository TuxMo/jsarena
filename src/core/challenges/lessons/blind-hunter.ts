import { LANGUAGES } from "../../contracts/strategy";
import { type Challenge, OBJECTIVE_KINDS } from "../types";

const starter = `// The hunter attacks the weakest enemy it can see.
// Its attacks keep missing. Find out why.

function decide(state) {
  const weakest = state.enemies.sort((a, b) => a.health - b.health)[0];

  if (weakest) {
    return { type: "attack", target: weakest.id };
  }
  return { type: "wait" };
}
`;

const solution = `function decide(state) {
  const reachable = state.enemies.filter((enemy) => enemy.distance === 1);
  const weakest = reachable.sort((a, b) => a.health - b.health || (a.id < b.id ? -1 : 1))[0];

  if (weakest) {
    return { type: "attack", target: weakest.id };
  }
  return { type: "wait" };
}
`;

export const blindHunter: Challenge = {
  id: "blind-hunter",
  version: 1,
  title: "The Blind Hunter",
  concept: "Filtering and sorting before choosing",
  goal: "Defeat every enemy within reach without wasting an attack.",
  variants: [
    {
      language: LANGUAGES.javascript,
      briefing:
        "This hunter sorts the enemies and attacks the first one. Attacks only land on an enemy one step away. Run it, read why the attack was rejected, then choose from the right list.",
      starter,
      solution,
      hints: [
        "Read the rejected attack in the turn log. Which enemy did the hunter choose, and how far away was it?",
        "Every enemy has a distance. An attack only reaches an enemy at distance 1. Narrow the list before you sort it.",
        "Filter first, then sort: state.enemies.filter((enemy) => enemy.distance === 1). Break health ties by ID so the choice is predictable.",
      ],
      explanation:
        'Sorting answered the question "which enemy is weakest?" but not "which enemy can I reach?" Filtering to reachable enemies first, then sorting, asks both questions in the right order. An empty list after filtering is a real answer too: the hunter waits instead of wasting a turn.',
    },
  ],
  fixtures: [
    {
      id: "two-shadows",
      title: "Two shadows",
      board: [".....", ".....", ".....", ".....", "....."],
      hero: { x: 2, y: 2 },
      dummies: [
        { id: "bat", name: "Bat", position: { x: 2, y: 1 }, health: 4, appearanceSeed: 101 },
        { id: "wisp", name: "Wisp", position: { x: 4, y: 4 }, health: 2, appearanceSeed: 202 },
      ],
      objective: { kind: OBJECTIVE_KINDS.defeatTargets, targetIds: ["bat"] },
      roundCap: 6,
    },
    {
      id: "nothing-in-reach",
      title: "Nothing in reach",
      board: ["....", "....", "...."],
      hero: { x: 0, y: 0 },
      dummies: [
        { id: "wisp", name: "Wisp", position: { x: 3, y: 2 }, health: 2, appearanceSeed: 303 },
      ],
      objective: { kind: OBJECTIVE_KINDS.defeatTargets, targetIds: [] },
      roundCap: 3,
    },
    {
      id: "surrounded",
      title: "Surrounded",
      board: ["....", "....", "...."],
      hero: { x: 1, y: 1 },
      dummies: [
        { id: "imp", name: "Imp", position: { x: 2, y: 1 }, health: 4, appearanceSeed: 404 },
        { id: "bat", name: "Bat", position: { x: 1, y: 0 }, health: 4, appearanceSeed: 505 },
        { id: "wisp", name: "Wisp", position: { x: 3, y: 2 }, health: 1, appearanceSeed: 606 },
      ],
      objective: { kind: OBJECTIVE_KINDS.defeatTargets, targetIds: ["bat", "imp"] },
      roundCap: 8,
    },
    {
      id: "empty-crypt",
      title: "An empty crypt",
      board: ["..."],
      hero: { x: 0, y: 0 },
      dummies: [],
      objective: { kind: OBJECTIVE_KINDS.defeatTargets, targetIds: [] },
      roundCap: 3,
    },
  ],
};
