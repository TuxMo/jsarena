import { LANGUAGES } from "../../contracts/strategy";
import { type Challenge, OBJECTIVE_KINDS } from "../types";

const starter = `// The skeleton walks east until something blocks it, then turns south.
// It keeps stepping into traps. Find out why.

function isOpen(cell) {
  return cell !== "wall";
}

function decide(state) {
  const { x, y } = state.self;
  const cells = state.map.cells;
  const east = cells[y][x + 1];
  const south = cells[y + 1] ? cells[y + 1][x] : undefined;

  if (isOpen(east)) {
    return { type: "move", direction: "east" };
  }
  if (isOpen(south)) {
    return { type: "move", direction: "south" };
  }
  return { type: "wait" };
}
`;

const solution = `function isOpen(cell) {
  return cell === "floor" || cell === "exit";
}

function decide(state) {
  const { x, y } = state.self;
  const cells = state.map.cells;
  const east = cells[y][x + 1];
  const south = cells[y + 1] ? cells[y + 1][x] : undefined;

  if (isOpen(east)) {
    return { type: "move", direction: "east" };
  }
  if (isOpen(south)) {
    return { type: "move", direction: "south" };
  }
  return { type: "wait" };
}
`;

export const wanderingSkeleton: Challenge = {
  id: "wandering-skeleton",
  version: 1,
  title: "The Wandering Skeleton",
  concept: "Conditionals that let the wrong cases through",
  goal: "Reach the exit without stepping on a trap.",
  variants: [
    {
      language: LANGUAGES.javascript,
      briefing:
        "This skeleton decides where to step by asking isOpen(cell). Run it and watch where it goes wrong, then fix the condition so it only walks onto safe cells.",
      starter,
      solution,
      hints: [
        "Look at what isOpen returns for every kind of cell: floor, wall, trap, and exit. Which ones should the skeleton walk onto?",
        'A condition written as "not a wall" also says yes to traps. It even says yes to undefined, which is what you get past the edge of the map.',
        'List the safe cells instead of the unsafe one: return cell === "floor" || cell === "exit";',
      ],
      explanation:
        'The original check asked "is this not a wall?" That is true for traps, and it is true for undefined past the edge of the map. Checking for the cells you want, instead of excluding the one you thought of, closes both gaps. When a condition guards something dangerous, prefer listing what is allowed.',
    },
  ],
  fixtures: [
    {
      id: "crypt",
      title: "The crypt",
      board: ["...^..", "##.##.", "....#.", ".##...", "...#.E"],
      hero: { x: 0, y: 0 },
      dummies: [],
      objective: { kind: OBJECTIVE_KINDS.reachExit },
      roundCap: 20,
    },
    {
      id: "edge",
      title: "The edge of the map",
      board: ["..#", "#..", "#.E"],
      hero: { x: 0, y: 0 },
      dummies: [],
      objective: { kind: OBJECTIVE_KINDS.reachExit },
      roundCap: 12,
    },
    {
      id: "doorstep",
      title: "A trap on the doorstep",
      board: [".^.", "...", "^.E"],
      hero: { x: 0, y: 0 },
      dummies: [],
      objective: { kind: OBJECTIVE_KINDS.reachExit },
      roundCap: 12,
    },
  ],
};
