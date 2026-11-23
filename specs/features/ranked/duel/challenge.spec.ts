import { realSandbox } from "@specs/helpers/platform/sandbox";
import { type ScriptedReply, ScriptedServer } from "@specs/helpers/platform/scripted-server";
import type { MatchResult } from "@src/app/api/endpoints/challenges";
import { ApiFailure } from "@src/app/api/failure";
import { RankedChallenge } from "@src/features/ranked/duel/challenge";
import { RankedMatch } from "@src/features/ranked/duel/match";
import type { ChallengeOutcome, Played } from "@src/features/ranked/duel/outcome";
import { describe, expect, it } from "vitest";

const WAIT = { language: "javascript", source: "function decide() { return { type: 'wait' }; }" };
const ATTEMPT = {
  ownItemId: "own-item",
  opponentItemId: "rival-item",
  strategy: WAIT,
  appearance: {
    seed: 3,
    generatorVersion: 2,
    recipe: {
      silhouette: "ghost",
      paletteId: "moonlight",
      eyes: "round",
      mouth: "grin",
      accessory: "none",
    } as const,
  },
};
const TIMEOUT = 30_000;

type Described =
  | { readonly kind: "refused"; readonly failure: ApiFailure }
  | { readonly kind: "recorded"; readonly replay: Played; readonly result: MatchResult }
  | { readonly kind: "local"; readonly replay: Played; readonly failure: ApiFailure };
const described = (outcome: ChallengeOutcome) =>
  outcome.show<Described>({
    refused: (failure) => ({ kind: "refused" as const, failure }),
    recorded: (replay, result) => ({ kind: "recorded" as const, replay, result }),
    local: (replay, failure) => ({ kind: "local" as const, replay, failure }),
  });
async function flow(replies: readonly ScriptedReply[]) {
  const { api, sent } = new ScriptedServer(replies);
  const runtimes = await realSandbox();
  const challenge = new RankedChallenge(api, new RankedMatch(runtimes));
  const outcome = described(await challenge.play(ATTEMPT, () => undefined));
  return { outcome, sent };
}

describe("RankedChallenge", () => {
  it(
    "creates the challenge, plays both strategies locally, then submits the replay",
    async () => {
      const { outcome, sent } = await flow([
        ScriptedServer.reply(200, ScriptedServer.OFFER),
        ScriptedServer.reply(200, ScriptedServer.ACCEPTED),
      ]);
      expect([outcome.kind, sent.map((request) => request.path)]).toEqual([
        "recorded",
        ["/api/challenges", "/api/challenges/challenge-1/replay"],
      ]);
    },
    TIMEOUT,
  );

  it(
    "sends only the pinned item and revision for each side with the replay",
    async () => {
      const { sent } = await flow([
        ScriptedServer.reply(200, ScriptedServer.OFFER),
        ScriptedServer.reply(200, ScriptedServer.ACCEPTED),
      ]);
      expect(sent[1]?.body).toMatchObject({
        challenger: { itemId: "own-item", revision: 2 },
        opponent: { itemId: "rival-item", revision: 5 },
        replay: { seed: 4242 },
      });
    },
    TIMEOUT,
  );

  it(
    "keeps the server result of an accepted match",
    async () => {
      const { outcome } = await flow([
        ScriptedServer.reply(200, ScriptedServer.OFFER),
        ScriptedServer.reply(200, ScriptedServer.ACCEPTED),
      ]);
      expect(outcome).toMatchObject({ kind: "recorded", result: { matchId: "match-1" } });
    },
    TIMEOUT,
  );

  it("plays nothing and keeps the failure when the challenge is refused", async () => {
    const { outcome, sent } = await flow([ScriptedServer.refusal("pair.limit", 90)]);
    expect([outcome, sent.length]).toEqual([
      { kind: "refused", failure: ApiFailure.of("pair.limit", 90) },
      1,
    ]);
  });

  it("refuses an offer that carries no opponent source without playing", async () => {
    const { source: _hidden, ...hidden } = ScriptedServer.OFFER.opponent;
    const { outcome, sent } = await flow([
      ScriptedServer.reply(200, { ...ScriptedServer.OFFER, opponent: hidden }),
    ]);
    expect([outcome.kind, sent.length]).toEqual(["refused", 1]);
  });

  it(
    "keeps the replay as a local result when the server rejects it",
    async () => {
      const { outcome } = await flow([
        ScriptedServer.reply(200, ScriptedServer.OFFER),
        ScriptedServer.refusal("revision.superseded"),
      ]);
      expect(outcome).toMatchObject({
        kind: "local",
        failure: { code: "revision.superseded" },
        replay: { seed: 4242 },
      });
    },
    TIMEOUT,
  );

  it(
    "keeps the replay as a local result when the server reply cannot be read",
    async () => {
      const { outcome } = await flow([
        ScriptedServer.reply(200, ScriptedServer.OFFER),
        ScriptedServer.reply(200, { unexpected: true }),
      ]);
      expect(outcome).toMatchObject({ kind: "local", failure: { code: "response.invalid" } });
    },
    TIMEOUT,
  );
});
