import { SPEC_RULES, specActor, specArena } from "@specs/helpers/game/arena";
import { type Action, DIRECTIONS } from "@src/core/contracts/action";
import type { Decision } from "@src/core/contracts/decision";
import type { PlayerView } from "@src/core/contracts/view";
import { duelReferee } from "@src/core/engine/match/duel";
import { type Decider, runMatch } from "@src/core/engine/match/loop";
import { createArena } from "@src/core/engine/match/setup";
import { applyEvents } from "@src/core/engine/turn/reducer";
import fc from "fast-check";
import { describe, expect, it, vi } from "vitest";

function scripted(actions: readonly Action[]): Decider {
  let index = 0;
  return {
    decide: async () => {
      const action = actions[index % actions.length] ?? { type: "wait" };
      index += 1;
      return { decision: { kind: "action", action }, logs: [] };
    },
  };
}

function constant(decision: Decision): Decider {
  return { decide: async () => ({ decision, logs: ["thinking"] }) };
}

const waiting = constant({ kind: "action", action: { type: "wait" } });
const striking = (target: string) =>
  constant({ kind: "action", action: { type: "attack", target } });

describe("runMatch", () => {
  const duelArena = specArena(
    ["..."],
    [specActor("hero", { x: 0, y: 0 }), specActor("rival", { x: 1, y: 0 })],
  );

  it("plays each active actor once per round in arena order", async () => {
    const record = await runMatch({
      initial: duelArena,
      deciders: new Map([
        ["hero", waiting],
        ["rival", waiting],
      ]),
      referee: duelReferee,
    });
    expect(record.turns.slice(0, 4).map((turn) => `${turn.round}:${turn.actorId}`)).toEqual([
      "1:hero",
      "1:rival",
      "2:hero",
      "2:rival",
    ]);
  });

  it("stops at the round cap and asks the referee to conclude", async () => {
    const record = await runMatch({
      initial: duelArena,
      deciders: new Map([
        ["hero", waiting],
        ["rival", waiting],
      ]),
      referee: duelReferee,
    });
    expect([record.turns.length, record.verdict]).toEqual([
      SPEC_RULES.roundCap * 2,
      { winnerId: undefined, reason: "equal-health" },
    ]);
  });

  it("stops as soon as the referee reaches a verdict", async () => {
    const record = await runMatch({
      initial: duelArena,
      deciders: new Map([
        ["hero", striking("rival")],
        ["rival", waiting],
      ]),
      referee: duelReferee,
    });
    expect([record.verdict, record.turns.at(-1)?.round]).toEqual([
      { winnerId: "hero", reason: "last-standing" },
      5,
    ]);
  });

  it("skips defeated actors' turns", async () => {
    const fallen = specArena(
      ["..."],
      [
        specActor("hero", { x: 0, y: 0 }),
        specActor("rival", { x: 1, y: 0 }, { status: "defeated" }),
        specActor("third", { x: 2, y: 0 }),
      ],
    );
    const rivalDecider = { decide: vi.fn(waiting.decide) };
    await runMatch({
      initial: fallen,
      deciders: new Map([
        ["hero", waiting],
        ["rival", rivalDecider],
        ["third", waiting],
      ]),
      referee: duelReferee,
    });
    expect(rivalDecider.decide).not.toHaveBeenCalled();
  });

  it("removes a faulted actor from the match", async () => {
    const fault = constant({ kind: "fault", diagnostic: { kind: "timeout", detail: "slow" } });
    const record = await runMatch({
      initial: duelArena,
      deciders: new Map([
        ["hero", fault],
        ["rival", waiting],
      ]),
      referee: duelReferee,
    });
    expect([record.verdict, record.final.actors[0]?.status]).toEqual([
      { winnerId: "rival", reason: "last-standing" },
      "faulted",
    ]);
  });

  it("records the decision, logs, and events of each turn", async () => {
    const record = await runMatch({
      initial: duelArena,
      deciders: new Map([
        ["hero", waiting],
        ["rival", waiting],
      ]),
      referee: duelReferee,
    });
    expect(record.turns[0]).toEqual({
      round: 1,
      actorId: "hero",
      decision: { kind: "action", action: { type: "wait" } },
      logs: ["thinking"],
      events: [{ kind: "waited", actorId: "hero" }],
    });
  });

  it("gives each decider a fresh view reflecting prior actions", async () => {
    const views: PlayerView[] = [];
    const watching = {
      decide: async (view: PlayerView) => {
        views.push(view);
        return waiting.decide(view);
      },
    };
    await runMatch({
      initial: duelArena,
      deciders: new Map([
        ["hero", striking("rival")],
        ["rival", watching],
      ]),
      referee: duelReferee,
    });
    expect(views[0]?.self.health).toBe(8);
  });

  it("reports each turn as it is played", async () => {
    const onTurn = vi.fn();
    await runMatch({
      initial: duelArena,
      deciders: new Map([
        ["hero", waiting],
        ["rival", waiting],
      ]),
      referee: duelReferee,
      onTurn,
    });
    expect(onTurn).toHaveBeenCalledTimes(SPEC_RULES.roundCap * 2);
  });

  it("refuses to play an actor without a decider", async () => {
    await expect(
      runMatch({
        initial: duelArena,
        deciders: new Map([["hero", waiting]]),
        referee: duelReferee,
      }),
    ).rejects.toThrow('No decider for actor "rival"');
  });

  it("propagates a decider failure such as cancellation", async () => {
    const cancelled = { decide: () => Promise.reject(new Error("Run cancelled")) };
    await expect(
      runMatch({
        initial: duelArena,
        deciders: new Map([
          ["hero", cancelled],
          ["rival", waiting],
        ]),
        referee: duelReferee,
      }),
    ).rejects.toThrow("Run cancelled");
  });
});

describe("runMatch properties", () => {
  const actionArbitrary: fc.Arbitrary<Action> = fc.oneof(
    fc.constantFrom(...DIRECTIONS).map((direction) => ({ type: "move", direction }) as const),
    fc
      .constantFrom("hero", "rival", "nobody")
      .map((target) => ({ type: "attack", target }) as const),
    fc.constant({ type: "wait" } as const),
  );
  const scriptArbitrary = fc.array(actionArbitrary, { minLength: 1, maxLength: 12 });

  function duelFor(seed: number) {
    return createArena({
      board: { rows: ["....", ".#^.", "...."] },
      placements: [
        { id: "hero", team: "player", position: { x: 0, y: 0 } },
        { id: "rival", team: "rival", position: { x: 3, y: 2 } },
      ],
      rules: { ...SPEC_RULES, roundCap: 12 },
      seed,
    });
  }

  function play(seed: number, heroScript: readonly Action[], rivalScript: readonly Action[]) {
    return runMatch({
      initial: duelFor(seed),
      deciders: new Map([
        ["hero", scripted(heroScript)],
        ["rival", scripted(rivalScript)],
      ]),
      referee: duelReferee,
    });
  }

  it("yields identical events and outcome for the same seed and actions", async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.integer(),
        scriptArbitrary,
        scriptArbitrary,
        async (seed, heroScript, rivalScript) => {
          expect(await play(seed, heroScript, rivalScript)).toEqual(
            await play(seed, heroScript, rivalScript),
          );
        },
      ),
    );
  });

  it("reproduces the final state by reducing the recorded events", async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.integer(),
        scriptArbitrary,
        scriptArbitrary,
        async (seed, heroScript, rivalScript) => {
          const record = await play(seed, heroScript, rivalScript);
          const replayed = applyEvents(
            record.initial,
            record.turns.flatMap((turn) => turn.events),
          );
          expect(replayed.actors).toEqual(record.final.actors);
        },
      ),
    );
  });

  it("keeps every actor inside the board with health between zero and the starting value", async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.integer(),
        scriptArbitrary,
        scriptArbitrary,
        async (seed, heroScript, rivalScript) => {
          const { final } = await play(seed, heroScript, rivalScript);
          const valid = final.actors.every(
            (actor) =>
              actor.position.x >= 0 &&
              actor.position.x < 4 &&
              actor.position.y >= 0 &&
              actor.position.y < 3 &&
              actor.health >= 0 &&
              actor.health <= 10,
          );
          expect(valid).toBe(true);
        },
      ),
    );
  });
});
