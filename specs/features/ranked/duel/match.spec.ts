import { realSandbox } from "@specs/helpers/platform/sandbox";
import { DuelSide } from "@src/core/opponents/duel";
import { CombatantRole } from "@src/core/replay/record";
import { RankedMatch } from "@src/features/ranked/duel/match";
import { describe, expect, it } from "vitest";

const RUN_TIMEOUT = { timeout: 30_000 };
const WAIT = { language: "javascript", source: "function decide() { return { type: 'wait' }; }" };
const APPEARANCE = {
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

async function play(seed: number) {
  const runtimes = await realSandbox();
  return new RankedMatch(runtimes).play({
    own: WAIT,
    opponent: WAIT,
    seed,
    appearance: APPEARANCE,
    onTurn: () => undefined,
  });
}

describe("RankedMatch", () => {
  it(
    "replays the issued seed with one player and one opponent",
    async () => {
      const replay = await play(12345);
      expect([replay.seed, replay.combatants.map((combatant) => combatant.role)]).toEqual([
        12345,
        [CombatantRole.PLAYER.name, CombatantRole.OPPONENT.name],
      ]);
    },
    RUN_TIMEOUT.timeout,
  );

  it(
    "names the challenger and the opponent by their match identifiers",
    async () => {
      const replay = await play(1);
      expect(replay.combatants.map((combatant) => combatant.actorId)).toEqual([
        DuelSide.PLAYER.id,
        DuelSide.RIVAL.id,
      ]);
    },
    RUN_TIMEOUT.timeout,
  );

  it(
    "ends two waiting monsters in a draw",
    async () => {
      const replay = await play(1);
      expect(replay.verdict.winnerId).toBeUndefined();
    },
    RUN_TIMEOUT.timeout,
  );

  it(
    "is deterministic for the same seed and strategies",
    async () => {
      const first = await play(99);
      const second = await play(99);
      expect(second).toEqual(first);
    },
    RUN_TIMEOUT.timeout * 2,
  );
});
