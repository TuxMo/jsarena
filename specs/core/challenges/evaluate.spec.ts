import { AppearanceGenerator } from "@src/core/appearance/generator";
import { ChallengeEvaluation } from "@src/core/challenges/evaluate";
import { Hero } from "@src/core/challenges/objectives";
import type { Challenge } from "@src/core/challenges/types";
import type { DecisionResult } from "@src/core/contracts/decision";
import type { StrategyRuntime } from "@src/core/sandbox/strategy";
import { describe, expect, it, vi } from "vitest";

const challenge: Challenge = {
  id: "corridor",
  version: 2,
  title: "Corridor",
  concept: "Spec",
  goal: "Reach the exit",
  variants: [
    {
      language: "javascript",
      briefing: "Walk east.",
      starter: "starter",
      solution: "solution",
      hints: ["a", "b", "c"],
      explanation: "done",
    },
  ],
  fixtures: [
    {
      id: "short",
      title: "Short hall",
      board: ["..E"],
      hero: { x: 0, y: 0 },
      dummies: [{ id: "bat", name: "Bat", position: { x: 1, y: 0 }, health: 4, appearanceSeed: 9 }],
      objective: { kind: "reach-exit" },
      roundCap: 4,
    },
    {
      id: "long",
      title: "Long hall",
      board: ["...E"],
      hero: { x: 0, y: 0 },
      dummies: [],
      objective: { kind: "reach-exit" },
      roundCap: 2,
    },
  ],
};

const moveEast: DecisionResult = {
  decision: { kind: "action", action: { type: "move", direction: "east" } },
  logs: [],
};

function runnerReturning(
  result: DecisionResult,
): StrategyRuntime & { decide: ReturnType<typeof vi.fn> } {
  return { decide: vi.fn().mockResolvedValue(result) };
}

const appearance = {
  seed: 3,
  generatorVersion: 2,
  recipe: {
    silhouette: "ghost",
    paletteId: "moonlight",
    eyes: "round",
    mouth: "grin",
    accessory: "none",
  } as const,
};
const strategy = { language: "javascript", source: "code" };

describe("evaluateChallenge", () => {
  it("evaluates every fixture in order", async () => {
    const run = await new ChallengeEvaluation(
      { challenge, strategy, appearance },
      runnerReturning(moveEast),
    ).run();
    expect(run.results.map((result) => result.fixtureId)).toEqual(["short", "long"]);
  });

  it("names each result after its fixture", async () => {
    const run = await new ChallengeEvaluation(
      { challenge, strategy, appearance },
      runnerReturning(moveEast),
    ).run();
    expect(run.results.map((result) => result.title)).toEqual(["Short hall", "Long hall"]);
  });

  it("passes only when every fixture passes", async () => {
    const run = await new ChallengeEvaluation(
      { challenge, strategy, appearance },
      runnerReturning(moveEast),
    ).run();
    expect([run.passed, run.results.map((result) => result.verdict.passed)]).toEqual([
      false,
      [false, false],
    ]);
  });

  it("runs the player's strategy for the hero and lets dummies wait without the sandbox", async () => {
    const runner = runnerReturning(moveEast);
    await new ChallengeEvaluation({ challenge, strategy, appearance }, runner).run();
    expect(
      runner.decide.mock.calls.every(
        ([request]) => request.strategy === strategy && request.view.self.id === Hero.ACTOR.id,
      ),
    ).toBe(true);
  });

  it("records a replay with the hero's appearance and language and each dummy's fixed appearance", async () => {
    const run = await new ChallengeEvaluation(
      { challenge, strategy, appearance },
      runnerReturning(moveEast),
    ).run();
    expect(run.results[0]?.replay.combatants).toEqual([
      { actorId: Hero.ACTOR.id, role: "player", appearance, language: "javascript" },
      {
        actorId: "bat",
        role: "dummy",
        appearance: AppearanceGenerator.CURRENT.create(9),
        name: "Bat",
      },
    ]);
  });

  it("names the lesson and its version in each replay", async () => {
    const run = await new ChallengeEvaluation(
      { challenge, strategy, appearance },
      runnerReturning(moveEast),
    ).run();
    expect(run.results[1]?.replay.scenario).toEqual({ id: "corridor/long", version: 2 });
  });

  it("propagates a stopped run", async () => {
    const runner = { decide: vi.fn().mockRejectedValue(new Error("The run was stopped")) };
    await expect(
      new ChallengeEvaluation({ challenge, strategy, appearance }, runner).run(),
    ).rejects.toThrow("The run was stopped");
  });

  it("reports progress as each fixture finishes", async () => {
    const onFixture = vi.fn();
    await new ChallengeEvaluation(
      { challenge, strategy, appearance, onFixture },
      runnerReturning(moveEast),
    ).run();
    expect(onFixture.mock.calls.map(([result]) => result.fixtureId)).toEqual(["short", "long"]);
  });
});
