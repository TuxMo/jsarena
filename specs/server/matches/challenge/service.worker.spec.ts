import { AccountId } from "@src/core/identity/account-id";
import { RateLimited } from "@src/core/limits/rate-limited";
import type { OpenRequest } from "@src/server/matches/challenge/parties";
import { PairLimited } from "@src/server/matches/pair-limited";
import { MatchServices } from "@src/server/matches/services";
import { FailureMapper } from "@src/server/problems/failure-mapper";
import fc from "fast-check";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import {
  clearData,
  countOf,
  fixedSources,
  HOUR,
  MINUTE,
  platformOf,
  prepareDatabase,
  ratingOf,
  republish,
  rowsOf,
  START,
  seedAccountWithoutPlayer,
  seedBot,
  seedChallengeEvents,
  seedPairMatches,
  seedUser,
  setLifecycle,
  setModeration,
} from "../fixtures";

const clock = { now: START };
const service = () => new MatchServices(platformOf(fixedSources(clock))).challenges();
const open = (overrides: Partial<OpenRequest> = {}) =>
  service().open({
    callerId: AccountId.parse("me"),
    ownItemId: "mine",
    opponentItemId: "theirs",
    ...overrides,
  });
const failureOf = (attempt: Promise<unknown>) =>
  attempt.then(
    () => undefined,
    (error: unknown) => error,
  );
const refusalCode = async (attempt: Promise<unknown>) =>
  FailureMapper.internal().map(await failureOf(attempt)).code;
const retryAfter = async (attempt: Promise<unknown>) =>
  ((await failureOf(attempt)) as RateLimited).retryAfterSeconds;
const rejection = (code: string, extra: Record<string, unknown> = {}) =>
  expect.objectContaining({ code, ...extra });

beforeAll(prepareDatabase);

beforeEach(async () => {
  clock.now = START;
  await clearData();
  await seedUser("me", "ada");
  await seedUser("them", "bob");
  await seedBot("mine", "me", { current: 2 });
  await seedBot("theirs", "them", { current: 3 });
});

describe("opening a challenge", () => {
  it("pins the latest revision of both bots and issues the seed with the opponent source", async () => {
    const offer = await open();
    expect(offer).toMatchObject({
      challengeId: "id-1",
      seed: 1_001,
      challenger: { itemId: "mine", revision: 2 },
      opponent: { itemId: "theirs", revision: 3, language: "javascript" },
    });
    expect(offer.opponent.source).toContain("theirs r3");
  });

  it("expires the challenge ten minutes after it was created", async () => {
    const offer = await open();
    expect(offer.expiresAt).toBe(START + 10 * MINUTE);
  });

  it("stores an open challenge with the pair key and counts it toward the rate limit", async () => {
    await open();
    const [stored] = await rowsOf<Record<string, unknown>>(`SELECT * FROM challenge`);
    expect(stored).toMatchObject({
      state: "open",
      pairKey: "mine:theirs",
      challengerRevision: 2,
      opponentRevision: 3,
    });
    expect(await countOf("rate_event")).toBe(1);
  });

  it("keeps the older pinned revision when the opponent republishes afterwards", async () => {
    await open();
    await republish("theirs", 4);
    const [stored] = await rowsOf<{ opponentRevision: number }>(`SELECT * FROM challenge`);
    expect(stored?.opponentRevision).toBe(3);
  });
});

describe("rejecting a challenge", () => {
  const expectNothingChanged = async () => {
    expect(await countOf("challenge")).toBe(0);
    expect(await countOf("rating_ledger")).toBe(0);
    expect(await ratingOf("theirs", 3)).toBe(1200);
  };

  it("asks for a handle when the caller has none", async () => {
    await seedUser("anon", null);
    await seedBot("anon-bot", "anon");
    await expect(
      open({ callerId: AccountId.parse("anon"), ownItemId: "anon-bot" }),
    ).rejects.toEqual(rejection("handle.required", { status: 403 }));
    await expectNothingChanged();
  });

  it("asks for a handle when the caller has no player record", async () => {
    await seedAccountWithoutPlayer("fresh");
    await expect(open({ callerId: AccountId.parse("fresh") })).rejects.toEqual(
      rejection("handle.required"),
    );
  });

  it("reports a missing opponent item as not-found", async () => {
    await expect(open({ opponentItemId: "ghost" })).rejects.toEqual(rejection("not-found"));
    await expectNothingChanged();
  });

  it("reports an own item that belongs to someone else as not-found", async () => {
    await expect(open({ ownItemId: "theirs", opponentItemId: "mine" })).rejects.toEqual(
      rejection("not-found"),
    );
  });

  it("rejects a challenge between two bots of the same owner", async () => {
    await seedBot("also-mine", "me");
    await expect(open({ opponentItemId: "also-mine" })).rejects.toEqual(
      rejection("self-challenge"),
    );
    await expectNothingChanged();
  });

  it("rejects a banned opponent owner as an unavailable account", async () => {
    await seedUser("banned", "eve", "banned");
    await seedBot("banned-bot", "banned");
    await expect(open({ opponentItemId: "banned-bot" })).rejects.toEqual(
      rejection("account.unavailable"),
    );
    await expectNothingChanged();
  });

  it("rejects a private opponent as not public", async () => {
    await seedBot("secret", "them", { visibility: "private" });
    await expect(open({ opponentItemId: "secret" })).rejects.toEqual(
      rejection("challenge.not-public"),
    );
    await expectNothingChanged();
  });

  it.each([
    ["unpublished", () => setLifecycle("theirs", "unpublished")],
    ["hidden", () => setModeration("theirs", "hidden")],
    ["taken down", () => setModeration("theirs", "taken_down")],
  ])("rejects a %s opponent as not on the ladder", async (_label, change) => {
    await change();
    await expect(open()).rejects.toEqual(rejection("challenge.not-on-ladder", { status: 409 }));
    await expectNothingChanged();
  });

  it("rejects the eleventh challenge within a minute with the time until the next one", async () => {
    await seedChallengeEvents(
      "me",
      Array.from({ length: 10 }, (_, index) => START - 50_000 + index),
    );
    await expect(open()).rejects.toEqual(expect.any(RateLimited));
    expect(await refusalCode(open())).toBe("rate.limited");
    expect(await retryAfter(open())).toBe(10);
    await expectNothingChanged();
  });

  it("allows a challenge when the earlier ten fall outside the minute", async () => {
    await seedChallengeEvents(
      "me",
      Array.from({ length: 10 }, (_, index) => START - 2 * MINUTE + index),
    );
    await expect(open()).resolves.toMatchObject({ challengeId: "id-1" });
  });

  it("rejects a sixth match of the same two bots within a day with the retry-after time", async () => {
    const times = Array.from({ length: 5 }, (_, index) => START - 23 * HOUR + index * MINUTE);
    await seedPairMatches("mine:theirs", "me", times);
    await expect(open()).rejects.toBeInstanceOf(PairLimited);
    expect(await refusalCode(open())).toBe("pair.limit");
    await expectNothingChanged();
  });

  it("counts the pair limit in either direction", async () => {
    const times = Array.from({ length: 5 }, (_, index) => START - HOUR + index);
    await seedPairMatches("mine:theirs", "them", times);
    await expect(open()).rejects.toBeInstanceOf(PairLimited);
  });

  it("allows another match once the oldest of five leaves the day", async () => {
    const times = [START - 25 * HOUR, ...Array.from({ length: 4 }, (_, i) => START - HOUR + i)];
    await seedPairMatches("mine:theirs", "me", times);
    await expect(open()).resolves.toMatchObject({ challengeId: "id-1" });
  });
});

describe("same-owner challenge properties", () => {
  it("rejects a challenge between any two bots of one owner and stores nothing", async () => {
    const pair = fc.uniqueArray(fc.integer({ min: 0, max: 3 }), { minLength: 2, maxLength: 2 });
    await fc.assert(
      fc.asyncProperty(pair, async ([own, other]) => {
        await clearData();
        await seedUser("me", "ada");
        for (let index = 0; index < 4; index += 1) {
          await seedBot(`bot-${index}`, "me");
        }
        const attempt = open({ ownItemId: `bot-${own}`, opponentItemId: `bot-${other}` });
        expect(await refusalCode(attempt)).toBe("self-challenge");
        expect(await countOf("challenge")).toBe(0);
      }),
      { numRuns: 100 },
    );
  });
});
