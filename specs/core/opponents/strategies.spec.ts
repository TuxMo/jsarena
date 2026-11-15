import { javascript, realSandbox } from "@specs/helpers/platform/sandbox";
import type { Decision } from "@src/core/contracts/decision";
import type { PlayerView } from "@src/core/contracts/view";
import { ChaserSource, PatrolSource, SurvivorSource } from "@src/core/opponents/strategies";
import type { StrategyRuntime } from "@src/core/sandbox/strategy";
import { beforeAll, describe, expect, it } from "vitest";

let runner: StrategyRuntime;

beforeAll(async () => {
  runner = await realSandbox();
});

const OPEN = Array.from({ length: 5 }, () => Array.from({ length: 5 }, () => "floor" as const));

type Body = { readonly x: number; readonly y: number; readonly health: number };

function view(self: Body, enemy: Body, turn = 1): PlayerView {
  const distance = Math.abs(self.x - enemy.x) + Math.abs(self.y - enemy.y);
  return {
    turn,
    self: { id: "rival", ...self },
    map: { width: 5, height: 5, cells: OPEN },
    enemies: [{ id: "hero", ...enemy, distance }],
  };
}

async function decisionOf(source: string, state: PlayerView): Promise<Decision> {
  return (await runner.decide({ strategy: javascript(source), view: state })).decision;
}

const SOURCES = [
  ["patrol", new PatrolSource().text()],
  ["chaser", new ChaserSource().text()],
  ["survivor", new SurvivorSource().text()],
] as const;

describe("every built-in strategy", () => {
  it.each(SOURCES)("%s attacks an adjacent enemy it can beat", async (_name, source) => {
    void _name;
    expect(
      await decisionOf(source, view({ x: 2, y: 2, health: 10 }, { x: 3, y: 2, health: 4 })),
    ).toEqual({
      kind: "action",
      action: { type: "attack", target: "hero" },
    });
  });

  it.each(SOURCES)("%s returns a valid action when there is no enemy", async (_name, source) => {
    void _name;
    const empty = { ...view({ x: 2, y: 2, health: 10 }, { x: 0, y: 0, health: 1 }), enemies: [] };
    expect((await decisionOf(source, empty)).kind).toBe("action");
  });

  it.each(SOURCES)("%s fits within the player source limit", (_name, source) => {
    void _name;
    expect(source.length < 32 * 1024).toBe(true);
  });
});

describe("chaser", () => {
  it("steps toward a distant enemy", async () => {
    expect(
      await decisionOf(
        new ChaserSource().text(),
        view({ x: 0, y: 2, health: 10 }, { x: 4, y: 2, health: 10 }),
      ),
    ).toEqual({
      kind: "action",
      action: { type: "move", direction: "east" },
    });
  });

  it("waits when walled in", async () => {
    const walled: PlayerView = {
      ...view({ x: 0, y: 0, health: 10 }, { x: 2, y: 2, health: 10 }),
      map: {
        width: 2,
        height: 2,
        cells: [
          ["floor", "wall"],
          ["wall", "floor"],
        ],
      },
    };
    expect(await decisionOf(new ChaserSource().text(), walled)).toEqual({
      kind: "action",
      action: { type: "wait" },
    });
  });
});

describe("survivor", () => {
  it("backs directly away from a stronger adjacent enemy", async () => {
    expect(
      await decisionOf(
        new SurvivorSource().text(),
        view({ x: 2, y: 2, health: 3 }, { x: 3, y: 2, health: 9 }),
      ),
    ).toEqual({
      kind: "action",
      action: { type: "move", direction: "west" },
    });
  });

  it("fights back when cornered by a stronger enemy", async () => {
    const cornered: PlayerView = {
      ...view({ x: 0, y: 0, health: 3 }, { x: 1, y: 0, health: 9 }),
      map: {
        width: 2,
        height: 2,
        cells: [
          ["floor", "floor"],
          ["wall", "wall"],
        ],
      },
    };
    expect(await decisionOf(new SurvivorSource().text(), cornered)).toEqual({
      kind: "action",
      action: { type: "attack", target: "hero" },
    });
  });

  it("waits rather than approach a stronger enemy it cannot escape further from", async () => {
    const stuck: PlayerView = {
      ...view({ x: 0, y: 0, health: 3 }, { x: 2, y: 0, health: 9 }),
      map: { width: 3, height: 1, cells: [["floor", "floor", "floor"]] },
    };
    expect(await decisionOf(new SurvivorSource().text(), stuck)).toEqual({
      kind: "action",
      action: { type: "wait" },
    });
  });
});

describe("patrol", () => {
  it("follows its fixed route regardless of where the enemy is", async () => {
    const early = await decisionOf(
      new PatrolSource().text(),
      view({ x: 2, y: 2, health: 10 }, { x: 4, y: 4, health: 10 }, 1),
    );
    const later = await decisionOf(
      new PatrolSource().text(),
      view({ x: 2, y: 2, health: 10 }, { x: 0, y: 0, health: 10 }, 1),
    );
    expect(later).toEqual(early);
  });

  it("changes leg every five turns", async () => {
    const first = await decisionOf(
      new PatrolSource().text(),
      view({ x: 2, y: 2, health: 10 }, { x: 4, y: 4, health: 10 }, 1),
    );
    const second = await decisionOf(
      new PatrolSource().text(),
      view({ x: 2, y: 2, health: 10 }, { x: 4, y: 4, health: 10 }, 6),
    );
    expect(second).not.toEqual(first);
  });
});
