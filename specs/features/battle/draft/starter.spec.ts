import { realSandbox } from "@specs/helpers/platform/sandbox";
import type { PlayerView } from "@src/core/contracts/view";
import type { StrategyRuntime } from "@src/core/sandbox/strategy";
import STARTER from "@src/features/battle/draft/guest/starter.js?raw";
import { beforeAll, describe, expect, it } from "vitest";

const BATTLE_STARTER = { language: "javascript", source: STARTER };
let runner: StrategyRuntime;

beforeAll(async () => {
  runner = await realSandbox();
});

const OPEN = Array.from({ length: 5 }, () => Array.from({ length: 5 }, () => "floor" as const));

function view(enemy: { x: number; y: number } | undefined): PlayerView {
  const self = { id: "player", x: 2, y: 2, health: 10 };
  const enemies =
    enemy === undefined
      ? []
      : [
          {
            id: "rival",
            ...enemy,
            health: 10,
            distance: Math.abs(enemy.x - 2) + Math.abs(enemy.y - 2),
          },
        ];
  return { turn: 1, self, map: { width: 5, height: 5, cells: OPEN }, enemies };
}

async function actionFor(enemy: { x: number; y: number } | undefined) {
  return (await runner.decide({ strategy: BATTLE_STARTER, view: view(enemy) })).decision;
}

describe("battle starter strategy", () => {
  it("attacks an adjacent enemy", async () => {
    expect(await actionFor({ x: 2, y: 1 })).toEqual({
      kind: "action",
      action: { type: "attack", target: "rival" },
    });
  });

  it.each([
    [{ x: 4, y: 2 }, "east"],
    [{ x: 0, y: 2 }, "west"],
    [{ x: 2, y: 4 }, "south"],
    [{ x: 2, y: 0 }, "north"],
  ] as const)("walks toward an enemy at %o by going %s", async (enemy, direction) => {
    expect(await actionFor(enemy)).toEqual({ kind: "action", action: { type: "move", direction } });
  });

  it("walks toward the nearest enemy even when a farther one is listed first", async () => {
    const enemies = [
      { id: "far", x: 0, y: 0, health: 10, distance: 4 },
      { id: "near", x: 4, y: 2, health: 10, distance: 2 },
    ];
    const outcome = await runner.decide({
      strategy: BATTLE_STARTER,
      view: { ...view(undefined), enemies },
    });
    expect(outcome.decision).toEqual({
      kind: "action",
      action: { type: "move", direction: "east" },
    });
  });
  it("waits when there is no enemy", async () => {
    expect(await actionFor(undefined)).toEqual({ kind: "action", action: { type: "wait" } });
  });
});
