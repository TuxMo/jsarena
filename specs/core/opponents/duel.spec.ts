import { javascript, javascriptSandbox, realSandbox } from "@specs/helpers/platform/sandbox";
import type { DecisionResult } from "@src/core/contracts/decision";
import { DUEL_MAP, PLAYER_ID, RIVAL_ID, runDuel } from "@src/core/opponents/duel";
import { findOpponent, OPPONENTS } from "@src/core/opponents/roster";
import type { SourceSandbox } from "@src/core/sandbox/protocol";
import { RuntimeRegistry } from "@src/core/sandbox/registry";
import type { StrategyRuntime } from "@src/core/sandbox/strategy";
import { beforeAll, describe, expect, it, vi } from "vitest";

let runner: StrategyRuntime;

beforeAll(async () => {
  runner = await realSandbox();
});

const appearance = { seed: 12, generatorVersion: 1 };
const WAIT = javascript("function decide() { return { type: 'wait' }; }");
const LOOP = javascript("function decide() { while (true) {} }");

function chaser() {
  const opponent = findOpponent("chaser");
  if (opponent === undefined) {
    throw new Error("chaser missing");
  }
  return opponent;
}

describe("DUEL_MAP", () => {
  it("is an eight by eight arena", () => {
    expect([DUEL_MAP.rows.length, DUEL_MAP.rows.every((row) => row.length === 8)]).toEqual([
      8,
      true,
    ]);
  });

  it("is the same when rotated half a turn, so neither corner is favored", () => {
    const rotated = [...DUEL_MAP.rows].reverse().map((row) => [...row].reverse().join(""));
    expect(rotated).toEqual(DUEL_MAP.rows);
  });
});

describe("runDuel", () => {
  it("records both combatants with their appearances and languages", async () => {
    const replay = await runDuel({ opponent: chaser(), strategy: WAIT, appearance }, runner);
    expect(replay.combatants).toEqual([
      { actorId: PLAYER_ID, role: "player", appearance, language: "javascript" },
      {
        actorId: RIVAL_ID,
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
    const replay = await runDuel(
      { opponent: chaser(), strategy: { language: "other", source: "wait" }, appearance },
      registry,
    );
    const otherRequests = vi.mocked(other.decide).mock.calls.map(([request]) => request);
    const javascriptRequests = javascriptDecide.mock.calls.map(([request]) => request);
    expect([
      replay.verdict,
      otherRequests.length > 0,
      otherRequests.every(({ source, view }) => source === "wait" && view.self.id === PLAYER_ID),
      javascriptRequests.length > 0,
      javascriptRequests.every(
        ({ source, view }) => source === chaser().strategy.source && view.self.id === RIVAL_ID,
      ),
      replay.combatants.map((combatant) => combatant.language),
    ]).toEqual([
      { winnerId: RIVAL_ID, reason: "last-standing" },
      true,
      true,
      true,
      true,
      ["other", "javascript"],
    ]);
  });
  it("lets the chaser defeat a strategy that only waits", async () => {
    const replay = await runDuel({ opponent: chaser(), strategy: WAIT, appearance }, runner);
    expect(replay.verdict).toEqual({ winnerId: RIVAL_ID, reason: "last-standing" });
  });

  it("awards the opponent when the player's strategy times out", async () => {
    const replay = await runDuel({ opponent: chaser(), strategy: LOOP, appearance }, runner);
    const playerTurns = replay.turns.filter((turn) => turn.actorId === PLAYER_ID);
    expect([replay.verdict, playerTurns.length]).toEqual([
      { winnerId: RIVAL_ID, reason: "last-standing" },
      1,
    ]);
  });

  it("reports each turn as it is played", async () => {
    const reported: number[] = [];
    const replay = await runDuel(
      {
        opponent: chaser(),
        strategy: WAIT,
        appearance,
        onTurn: (turn) => reported.push(turn.round),
      },
      runner,
    );
    expect(reported).toEqual(replay.turns.map((turn) => turn.round));
  });

  it("names the opponent as the scenario", async () => {
    const replay = await runDuel({ opponent: chaser(), strategy: WAIT, appearance }, runner);
    expect(replay.scenario).toEqual({ id: "pit/chaser", version: 1 });
  });

  it("plays the same duel the same way every time", async () => {
    const first = await runDuel({ opponent: chaser(), strategy: WAIT, appearance }, runner);
    const second = await runDuel({ opponent: chaser(), strategy: WAIT, appearance }, runner);
    expect(second.turns).toEqual(first.turns);
  });

  it("gives the same result regardless of the player's appearance", async () => {
    const plain = await runDuel({ opponent: chaser(), strategy: WAIT, appearance }, runner);
    const rerolled = await runDuel(
      { opponent: chaser(), strategy: WAIT, appearance: { seed: 999, generatorVersion: 1 } },
      runner,
    );
    expect(rerolled.turns).toEqual(plain.turns);
  });

  it.each(OPPONENTS.map((opponent) => [opponent.id, opponent] as const))(
    "runs %s against another built-in without any rejected action",
    async (_id, opponent) => {
      void _id;
      const replay = await runDuel({ opponent, strategy: chaser().strategy, appearance }, runner);
      const rejected = replay.turns
        .flatMap((turn) => turn.events)
        .filter((event) => event.kind === "action-invalid" || event.kind === "faulted");
      expect(rejected).toEqual([]);
    },
  );
});
