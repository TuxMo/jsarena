import { AccountId } from "@src/core/identity/account-id";
import { ReplayRejected } from "@src/core/ranked/replay-rejected";
import { PairAllowance } from "@src/server/matches/pair-allowance";
import { PairLimited } from "@src/server/matches/pair-limited";
import { ReplayAttempts } from "@src/server/matches/replay/attempts";
import { Replayability, ReplayGate } from "@src/server/matches/replay/gate";
import type { ReplayRequest } from "@src/server/matches/replay/request";
import { MatchServices } from "@src/server/matches/services";
import { Bots } from "@src/server/matches/store/bots";
import { Challenges } from "@src/server/matches/store/challenges";
import { PairHistory } from "@src/server/matches/store/pair-history";
import { FailureMapper } from "@src/server/problems/failure-mapper";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import {
  clearData,
  fixedSources,
  HOUR,
  MINUTE,
  platformOf,
  prepareDatabase,
  republish,
  rowsOf,
  START,
  seedBot,
  seedPairMatches,
  seedUser,
  setLifecycle,
  setModeration,
  wireReplay,
} from "../fixtures";

const clock = { now: START };
const platform = () => platformOf(fixedSources(clock));
const gate = () => {
  const database = platform().database();
  const replayability = new Replayability(new Bots(database), new Challenges(database));
  return new ReplayGate(replayability, new PairAllowance(new PairHistory(database)));
};
const refusalOf = async (attempt: Awaited<ReturnType<typeof attemptWith>>) => {
  const failure = await gate()
    .assertAcceptable(attempt)
    .then(
      () => undefined,
      (error: unknown) => error,
    );
  return [failure?.constructor, FailureMapper.internal().map(failure).code];
};
async function attemptWith(
  overrides: Partial<ReplayRequest> = {},
  seedShift = 0,
  submittedAt = START,
) {
  const offer = await new MatchServices(platform()).challenges().open({
    callerId: AccountId.parse("me"),
    ownItemId: "mine",
    opponentItemId: "theirs",
  });
  const request = {
    callerId: AccountId.parse("me"),
    challengeId: offer.challengeId,
    replay: wireReplay(offer.seed + seedShift),
    challenger: { itemId: "mine", revision: 2 },
    opponent: { itemId: "theirs", revision: 3 },
    ...overrides,
  };
  clock.now = submittedAt;
  const attempts = new ReplayAttempts(new Challenges(platform().database()), platform().clock());
  return attempts.attemptFor(request);
}
const stateOfChallenge = async () =>
  (await rowsOf<{ state: string }>(`SELECT state FROM challenge`))[0]?.state;

beforeAll(prepareDatabase);

beforeEach(async () => {
  clock.now = START;
  await clearData();
  await seedUser("me", "ada");
  await seedUser("them", "bob");
  await seedBot("mine", "me", { current: 2 });
  await seedBot("theirs", "them", { current: 3 });
});

describe("ReplayGate", () => {
  it("lets a replay for an open challenge with current pinned revisions through", async () => {
    await expect(gate().assertAcceptable(await attemptWith())).resolves.toBeUndefined();
  });

  it("rejects a replay that names other revisions than the pinned ones", async () => {
    const attempt = await attemptWith({ challenger: { itemId: "mine", revision: 1 } });
    expect(await refusalOf(attempt)).toEqual([ReplayRejected, "revision.mismatch"]);
  });

  it("rejects a replay whose seed was not issued", async () => {
    const attempt = await attemptWith({}, 1);
    expect(await refusalOf(attempt)).toEqual([ReplayRejected, "seed.invalid"]);
  });

  it("rejects a replay after the window and marks the challenge expired", async () => {
    const late = await attemptWith({}, 0, START + 10 * MINUTE);
    expect(await refusalOf(late)).toEqual([ReplayRejected, "challenge.expired"]);
    expect(await stateOfChallenge()).toBe("expired");
  });

  it("leaves the challenge open when the rejection is not an expiry", async () => {
    const attempt = await attemptWith({ challenger: { itemId: "mine", revision: 1 } });
    await gate()
      .assertAcceptable(attempt)
      .catch(() => undefined);
    expect(await stateOfChallenge()).toBe("open");
  });

  it("rejects a replay as superseded when the opponent republished after the challenge", async () => {
    const attempt = await attemptWith();
    await republish("theirs", 4);
    expect(await refusalOf(attempt)).toEqual([ReplayRejected, "revision.superseded"]);
  });

  it("rejects a replay as superseded when the challenger republished after the challenge", async () => {
    const attempt = await attemptWith();
    await republish("mine", 3);
    expect(await refusalOf(attempt)).toEqual([ReplayRejected, "revision.superseded"]);
  });

  it.each([
    ["unpublished", () => setLifecycle("theirs", "unpublished")],
    ["hidden", () => setModeration("theirs", "hidden")],
    ["taken down", () => setModeration("theirs", "taken_down")],
  ])("rejects a replay as superseded when the opponent was %s", async (_label, change) => {
    const attempt = await attemptWith();
    await change();
    expect(await refusalOf(attempt)).toEqual([ReplayRejected, "revision.superseded"]);
  });

  it("rejects a replay when the pair already has five matches in the last day", async () => {
    const attempt = await attemptWith();
    const times = Array.from({ length: 5 }, (_, index) => START - 2 * HOUR + index);
    await seedPairMatches("mine:theirs", "me", times);
    expect(await refusalOf(attempt)).toEqual([PairLimited, "pair.limit"]);
  });
});
