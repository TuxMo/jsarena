import { javascript, javascriptSandbox, realSandbox } from "@specs/helpers/platform/sandbox";
import type { DecisionResult } from "@src/core/contracts/decision";
import { DuelArena, DuelRun, DuelSide } from "@src/core/opponents/duel";
import { Opponents } from "@src/core/opponents/roster";
import type { SourceSandbox } from "@src/core/sandbox/protocol";
import { RuntimeRegistry } from "@src/core/sandbox/registry";
import type { StrategyRuntime } from "@src/core/sandbox/strategy";
import { beforeAll, describe, expect, it, vi } from "vitest";

let runner: StrategyRuntime;

beforeAll(async () => {
  runner = await realSandbox();
});

const appearance = {
  seed: 12,
  generatorVersion: 2,
  recipe: {
    silhouette: "ghost",
    paletteId: "moonlight",
    eyes: "round",
    mouth: "grin",
    accessory: "none",
  } as const,
};
const WAIT = javascript("function decide() { return { type: 'wait' }; }");
const LOOP = javascript("function decide() { while (true) {} }");

function chaser() {
  const opponent = Opponents.ROSTER.find("chaser");
  if (opponent === undefined) {
    throw new Error("chaser missing");
  }
  return opponent;
}

describe("DuelSide", () => {
  it("equals only the same side", () => {
    expect([
      DuelSide.PLAYER.equals(DuelSide.PLAYER),
      DuelSide.PLAYER.equals(DuelSide.RIVAL),
    ]).toEqual([true, false]);
  });
});
describe("DuelArena.create", () => {
  it("places the player in one corner and the rival in the opposite corner", () => {
    const placed = new DuelArena().create(5).actors.map((actor) => [actor.id, actor.position]);
    expect(placed).toEqual([
      [DuelSide.PLAYER.id, { x: 0, y: 0 }],
      [DuelSide.RIVAL.id, { x: 7, y: 7 }],
    ]);
  });
  it("orders the turns the same way for the same seed", () => {
    expect(new DuelArena().create(5).order).toEqual(new DuelArena().create(5).order);
  });
});
describe("DuelArena.board", () => {
  it("is an eight by eight arena", () => {
    expect([
      new DuelArena().board().rows.length,
      new DuelArena().board().rows.every((row) => row.length === 8),
    ]).toEqual([8, true]);
  });

  it("is the same when rotated half a turn, so neither corner is favored", () => {
    const rotated = [...new DuelArena().board().rows]
      .reverse()
      .map((row) => [...row].reverse().join(""));
    expect(rotated).toEqual(new DuelArena().board().rows);
  });
});

describe("DuelRun", () => {
  it("records both combatants with their appearances and languages", async () => {
    const replay = await new DuelRun(
      { opponent: chaser(), strategy: WAIT, appearance },
      runner,
    ).run();
    expect(replay.combatants).toEqual([
      { actorId: DuelSide.PLAYER.id, role: "player", appearance, language: "javascript" },
      {
        actorId: DuelSide.RIVAL.id,
        role: "opponent",
        appearance: chaser().appearance,
        language: "javascript",
      },
    ]);
  });
  it("lets strategies in different languages fight, each in its own runtime", async () => {
    const waited: DecisionResult = {
      decision: { kind: "action", action: { type: "wait" } },
      logs: [],
    };
    const other: SourceSandbox = {
      decide: vi.fn().mockResolvedValue(waited),
      cancel: () => undefined,
      dispose: () => undefined,
    };
    const javascriptRuntime = await javascriptSandbox();
    const javascriptDecide = vi.spyOn(javascriptRuntime, "decide");
    const registry = new RuntimeRegistry(
      new Map<string, () => SourceSandbox>([
        ["javascript", () => javascriptRuntime],
        ["other", () => other],
      ]),
    );
    const replay = await new DuelRun(
      { opponent: chaser(), strategy: { language: "other", source: "wait" }, appearance },
      registry,
    ).run();
    const otherRequests = vi.mocked(other.decide).mock.calls.map(([request]) => request);
    const javascriptRequests = javascriptDecide.mock.calls.map(([request]) => request);
    expect([
      replay.verdict,
      otherRequests.length > 0,
      otherRequests.every(
        ({ source, view }) => source === "wait" && view.self.id === DuelSide.PLAYER.id,
      ),
      javascriptRequests.length > 0,
      javascriptRequests.every(
        ({ source, view }) =>
          source === chaser().strategy.source && view.self.id === DuelSide.RIVAL.id,
      ),
      replay.combatants.map((combatant) => combatant.language),
    ]).toEqual([
      { winnerId: DuelSide.RIVAL.id, reason: "last-standing" },
      true,
      true,
      true,
      true,
      ["other", "javascript"],
    ]);
  });
  it("lets the chaser defeat a strategy that only waits", async () => {
    const replay = await new DuelRun(
      { opponent: chaser(), strategy: WAIT, appearance },
      runner,
    ).run();
    expect(replay.verdict).toEqual({ winnerId: DuelSide.RIVAL.id, reason: "last-standing" });
  });

  it("awards the opponent when the player's strategy times out", async () => {
    const replay = await new DuelRun(
      { opponent: chaser(), strategy: LOOP, appearance },
      runner,
    ).run();
    const playerTurns = replay.turns.filter((turn) => turn.actorId === DuelSide.PLAYER.id);
    expect([replay.verdict, playerTurns.length]).toEqual([
      { winnerId: DuelSide.RIVAL.id, reason: "last-standing" },
      1,
    ]);
  });

  it("reports each turn as it is played", async () => {
    const reported: number[] = [];
    const replay = await new DuelRun(
      {
        opponent: chaser(),
        strategy: WAIT,
        appearance,
        onTurn: (turn) => reported.push(turn.round),
      },
      runner,
    ).run();
    expect(reported).toEqual(replay.turns.map((turn) => turn.round));
  });

  it("names the opponent as the scenario", async () => {
    const replay = await new DuelRun(
      { opponent: chaser(), strategy: WAIT, appearance },
      runner,
    ).run();
    expect(replay.scenario).toEqual({ id: "pit/chaser", version: 1 });
  });

  it("plays the same duel the same way every time", async () => {
    const first = await new DuelRun(
      { opponent: chaser(), strategy: WAIT, appearance },
      runner,
    ).run();
    const second = await new DuelRun(
      { opponent: chaser(), strategy: WAIT, appearance },
      runner,
    ).run();
    expect(second.turns).toEqual(first.turns);
  });

  it("gives the same result regardless of the player's appearance", async () => {
    const plain = await new DuelRun(
      { opponent: chaser(), strategy: WAIT, appearance },
      runner,
    ).run();
    const rerolled = await new DuelRun(
      {
        opponent: chaser(),
        strategy: WAIT,
        appearance: {
          seed: 999,
          generatorVersion: 2,
          recipe: {
            silhouette: "ghost",
            paletteId: "moonlight",
            eyes: "round",
            mouth: "grin",
            accessory: "none",
          } as const,
        },
      },
      runner,
    ).run();
    expect(rerolled.turns).toEqual(plain.turns);
  });

  it.each(Opponents.ROSTER.all().map((opponent) => [opponent.id, opponent] as const))(
    "runs %s against another built-in without any rejected action",
    async (_id, opponent) => {
      void _id;
      const replay = await new DuelRun(
        { opponent, strategy: chaser().strategy, appearance },
        runner,
      ).run();
      const rejected = replay.turns
        .flatMap((turn) => turn.events)
        .filter((event) => event.kind === "action-invalid" || event.kind === "faulted");
      expect(rejected).toEqual([]);
    },
  );
});
