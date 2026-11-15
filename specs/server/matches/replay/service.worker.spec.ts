import { env } from "cloudflare:test";
import { AccountId } from "@src/core/identity/account-id";
import { ReplayRejected } from "@src/core/ranked/replay-rejected";
import { PairWindow } from "@src/core/rating/pair-limit";
import { Acceptance } from "@src/server/matches/acceptance/acceptance";
import { PairAllowance } from "@src/server/matches/pair-allowance";
import { ReplayAdmission } from "@src/server/matches/replay/admission";
import { ReplayAttempts } from "@src/server/matches/replay/attempts";
import { ReplayCommit } from "@src/server/matches/replay/commit";
import { Replayability, ReplayGate } from "@src/server/matches/replay/gate";
import { ReplayScoring } from "@src/server/matches/replay/scoring";
import { ReplayService } from "@src/server/matches/replay/service";
import { ReplaySettlement } from "@src/server/matches/replay/settlement";
import { MatchServices } from "@src/server/matches/services";
import { Bots } from "@src/server/matches/store/bots";
import { Challenges } from "@src/server/matches/store/challenges";
import { PairHistory } from "@src/server/matches/store/pair-history";
import { FailureMapper } from "@src/server/problems/failure-mapper";
import fc from "fast-check";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import {
  clearData,
  countOf,
  fixedSources,
  HOUR,
  platformOf,
  prepareDatabase,
  RIVAL_ACTOR,
  ratingOf,
  rowsOf,
  START,
  seedBot,
  seedPairMatches,
  seedUser,
  setRating,
  wireReplay,
} from "../fixtures";

const clock = { now: START };
const sources = fixedSources(clock);
const platform = () => platformOf(sources);
const challenges = () => new MatchServices(platform()).challenges();
const replays = () => new MatchServices(platform()).replays();
const matches = () => new MatchServices(platform()).results();
const rejection = (code: string, extra: Record<string, unknown> = {}) =>
  expect.objectContaining({ code, ...extra });

async function openChallenge() {
  const offer = await challenges().open({
    callerId: AccountId.parse("me"),
    ownItemId: "mine",
    opponentItemId: "theirs",
  });
  return { offer, challengeId: offer.challengeId };
}

type Pin = { itemId: string; revision: number };
const pins = (
  challenger: Pin = { itemId: "mine", revision: 2 },
  opponent = { itemId: "theirs", revision: 3 },
) => ({
  challenger,
  opponent,
});

async function submit(
  challenge: Awaited<ReturnType<typeof openChallenge>>,
  overrides: Record<string, unknown> = {},
) {
  return replays().accept({
    callerId: AccountId.parse("me"),
    challengeId: challenge.challengeId,
    replay: wireReplay(challenge.offer.seed),
    ...pins(),
    ...overrides,
  });
}

beforeAll(prepareDatabase);

beforeEach(async () => {
  clock.now = START;
  await clearData();
  await seedUser("me", "ada");
  await seedUser("them", "bob");
  await seedBot("mine", "me", { current: 2 });
  await seedBot("theirs", "them", { current: 3 });
});

describe("accepting a replay", () => {
  it("records the match as submitted and scores a win between equal ratings", async () => {
    const challenge = await openChallenge();
    const result = await submit(challenge);
    expect(result).toEqual({
      matchId: expect.any(String),
      verification: "submitted",
      winner: "challenger",
      engineVersion: 1,
      challengerDelta: 16,
    });
  });

  it("moves exactly the two pinned revisions by equal and opposite amounts", async () => {
    await submit(await openChallenge());
    expect(await ratingOf("mine", 2)).toBe(1216);
    expect(await ratingOf("theirs", 3)).toBe(1184);
  });

  it("leaves every other revision at its rating", async () => {
    await submit(await openChallenge());
    expect([
      await ratingOf("mine", 1),
      await ratingOf("theirs", 1),
      await ratingOf("theirs", 2),
    ]).toEqual([1200, 1200, 1200]);
  });

  it("writes one ledger row per pinned revision with the rating before the match", async () => {
    await setRating("theirs", 3, 1300);
    await submit(await openChallenge());
    const rows = await rowsOf(
      `SELECT itemId, revision, before, delta, voided FROM rating_ledger ORDER BY itemId`,
    );
    expect(rows).toEqual([
      { itemId: "mine", revision: 2, before: 1200, delta: 20, voided: 0 },
      { itemId: "theirs", revision: 3, before: 1300, delta: -20, voided: 0 },
    ]);
  });

  it("scores a loss for the challenger when the opponent combatant wins", async () => {
    const challenge = await openChallenge();
    const replay = wireReplay(challenge.offer.seed, RIVAL_ACTOR);
    const result = await submit(challenge, { replay });
    expect([result.winner, result.challengerDelta]).toEqual(["opponent", -16]);
  });

  it("scores a draw between unequal ratings in favor of the lower rating", async () => {
    await setRating("mine", 2, 1400);
    const challenge = await openChallenge();
    const result = await submit(challenge, { replay: wireReplay(challenge.offer.seed, null) });
    expect([result.winner, await ratingOf("mine", 2), await ratingOf("theirs", 3)]).toEqual([
      "draw",
      1392,
      1208,
    ]);
  });

  it("stores the engine version, the verification state, and the replay", async () => {
    const challenge = await openChallenge();
    await submit(challenge);
    const [stored] = await rowsOf<Record<string, unknown>>(`SELECT * FROM ranked_match`);
    expect(stored).toMatchObject({
      engineVersion: "1",
      verification: "submitted",
      seed: challenge.offer.seed,
      pairKey: "mine:theirs",
      challengerId: "me",
      opponentId: "them",
    });
    expect(JSON.parse(String(stored?.replayJson))).toMatchObject({ seed: challenge.offer.seed });
  });

  it("marks the challenge accepted", async () => {
    await submit(await openChallenge());
    const [stored] = await rowsOf<{ state: string }>(`SELECT state FROM challenge`);
    expect(stored?.state).toBe("accepted");
  });

  it("reads the result back for the challenger only", async () => {
    const result = await submit(await openChallenge());
    await expect(matches().find(result.matchId, AccountId.parse("me"))).resolves.toEqual(result);
    await expect(matches().find(result.matchId, AccountId.parse("them"))).rejects.toEqual(
      rejection("not-found"),
    );
  });
});

describe("rejecting a replay", () => {
  const expectNoMatch = async () => {
    expect(await countOf("ranked_match")).toBe(0);
    expect(await countOf("rating_ledger")).toBe(0);
    expect([await ratingOf("mine", 2), await ratingOf("theirs", 3)]).toEqual([1200, 1200]);
  };

  it("rejects a replay that fails the shape and keeps the challenge open", async () => {
    const challenge = await openChallenge();
    const replay = { ...wireReplay(challenge.offer.seed), extra: true };
    await expect(submit(challenge, { replay })).rejects.toEqual(
      rejection("replay.invalid", { status: 400 }),
    );
    await expectNoMatch();
    const [stored] = await rowsOf<{ state: string }>(`SELECT state FROM challenge`);
    expect(stored?.state).toBe("open");
  });

  it("rejects a replay whose winner fought nobody", async () => {
    const challenge = await openChallenge();
    const replay = wireReplay(challenge.offer.seed, "ghost");
    await expect(submit(challenge, { replay })).rejects.toEqual(rejection("replay.invalid"));
  });

  it("rejects a seed issued to another caller", async () => {
    const challenge = await openChallenge();
    await expect(submit(challenge, { callerId: AccountId.parse("them") })).rejects.toEqual(
      rejection("seed.invalid"),
    );
    await expectNoMatch();
  });

  it("rejects an unknown challenge as an invalid seed", async () => {
    const challenge = await openChallenge();
    await expect(submit(challenge, { challengeId: "ghost" })).rejects.toEqual(
      rejection("seed.invalid"),
    );
  });

  it("rejects a second replay for a used seed and leaves the first result unchanged", async () => {
    const challenge = await openChallenge();
    await submit(challenge);
    const failure = await submit(challenge).then(
      () => undefined,
      (error: unknown) => error,
    );
    expect([failure instanceof ReplayRejected, FailureMapper.internal().map(failure).code]).toEqual(
      [true, "seed.used"],
    );
    expect([await countOf("ranked_match"), await ratingOf("mine", 2)]).toEqual([1, 1216]);
  });

  it("accepts exactly one of two replays submitted at the same time", async () => {
    const challenge = await openChallenge();
    const outcomes = await Promise.allSettled([submit(challenge), submit(challenge)]);
    expect(outcomes.map((outcome) => outcome.status).sort()).toEqual(["fulfilled", "rejected"]);
    expect([
      await countOf("ranked_match"),
      await countOf("rating_ledger"),
      await ratingOf("mine", 2),
    ]).toEqual([1, 2, 1216]);
  });

  it("stops parallel replays from exceeding the pair limit", async () => {
    await seedPairMatches(
      "mine:theirs",
      "me",
      Array.from({ length: 4 }, (_, index) => START - HOUR + index),
    );
    const first = await openChallenge();
    const second = await openChallenge();
    const outcomes = await Promise.allSettled([submit(first), submit(second)]);
    expect(outcomes.map((outcome) => outcome.status).sort()).toEqual(["fulfilled", "rejected"]);
    expect(await countOf("ranked_match")).toBe(5);
  });

  it("reports a generic failure when the batch changes nothing for an unknown reason", async () => {
    const challenge = await openChallenge();
    const database = platform().database();
    const history = new PairHistory(database);
    const gate = new ReplayGate(
      new Replayability(new Bots(database), new Challenges(database)),
      new PairAllowance(history),
    );
    const real = new Acceptance(env.DB, PairWindow.STANDARD.window());
    const unchanged = Object.create(real, { run: { value: async () => false } });
    const scoring = new ReplayScoring(new Bots(database), platform().ids());
    const settlement = new ReplaySettlement(scoring, new ReplayCommit(unchanged, gate));
    const attempts = new ReplayAttempts(new Challenges(database), platform().clock());
    const failing = new ReplayService(new ReplayAdmission(attempts, gate), settlement);
    await expect(
      failing.accept({
        callerId: AccountId.parse("me"),
        challengeId: challenge.challengeId,
        replay: wireReplay(challenge.offer.seed),
        ...pins(),
      }),
    ).rejects.toEqual(rejection("internal", { status: 500 }));
  });
});

describe("settlement properties", () => {
  const ratings = fc.array(fc.integer({ min: 800, max: 2000 }), { minLength: 5, maxLength: 5 });
  const slots = [
    ["mine", 1],
    ["mine", 2],
    ["theirs", 1],
    ["theirs", 2],
    ["theirs", 3],
  ] as const;
  it("changes only the two pinned revisions, by equal and opposite amounts", async () => {
    await fc.assert(
      fc.asyncProperty(ratings, async (before) => {
        await clearData();
        await seedUser("me", "ada");
        await seedUser("them", "bob");
        await seedBot("mine", "me", { current: 2 });
        await seedBot("theirs", "them", { current: 3 });
        for (const [index, [item, revision]] of slots.entries()) {
          await setRating(item, revision, before[index] as number);
        }
        await submit(await openChallenge());
        const after = await Promise.all(slots.map(([item, revision]) => ratingOf(item, revision)));
        expect([after[0], after[2], after[3]]).toEqual([before[0], before[2], before[3]]);
        expect((after[1] as number) + (after[4] as number)).toBe(
          (before[1] as number) + (before[4] as number),
        );
      }),
      { numRuns: 100 },
    );
  });
});
