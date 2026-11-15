import { type ProblemCode, ReplayProblem } from "@src/core/problems/code";
import { RankedChallenge, type ReplaySubmission } from "@src/core/ranked/challenge";
import { PinnedRevision } from "@src/core/ranked/pinned-revision";
import type { ItemFacts, OwnerFacts } from "@src/core/visibility/facts";
import { Listing } from "@src/core/visibility/listing";
import fc from "fast-check";
import { describe, expect, it } from "vitest";

const pinned = {
  challenger: new PinnedRevision("mine", 2),
  opponent: new PinnedRevision("theirs", 5),
};
const challenge = RankedChallenge.open({ id: "c1", challengerId: "a", seed: 9, now: 0, pinned });
const owner: OwnerFacts = { status: "active" };
const base = {
  ownerId: "o",
  visibility: "public",
  lifecycle: "active",
  moderation: "visible",
} as const;
const listing = (item: ItemFacts, ownerFacts: OwnerFacts = owner) => new Listing(item, ownerFacts);
const ladder = {
  challenger: listing({ ...base, currentRevision: 2 }),
  opponent: listing({ ...base, currentRevision: 5 }),
};
const submission: ReplaySubmission = { callerId: "a", seed: 9, pinned, now: 1 };
const rejects = (code: ProblemCode) => expect.objectContaining({ code });

describe("Challenge.open", () => {
  const opened = RankedChallenge.open({
    id: "c1",
    challengerId: "player-a",
    seed: 77,
    now: 1_000,
    pinned,
  });

  it("starts open with the issued seed and pinned revisions", () => {
    expect(opened.record()).toMatchObject({
      id: "c1",
      seed: 77,
      pinned: {
        challenger: { itemId: "mine", revision: 2 },
        opponent: { itemId: "theirs", revision: 5 },
      },
    });
    expect(opened.record().state).toBe("open");
  });

  it("expires ten minutes after creation", () => {
    expect(opened.record().expiresAt).toBe(1_000 + 600_000);
  });
});

describe("Challenge.accept", () => {
  it("moves an open challenge to accepted", () => {
    expect(challenge.accept().record().state).toBe("accepted");
  });

  it("leaves an expired challenge expired", () => {
    expect(challenge.settle(challenge.record().expiresAt).accept().record().state).toBe("expired");
  });
});

describe("Challenge.settle", () => {
  it("keeps the challenge open before the expiry time", () => {
    expect(challenge.settle(challenge.record().expiresAt - 1).record().state).toBe("open");
  });

  it("expires the challenge at the expiry time", () => {
    expect(challenge.settle(challenge.record().expiresAt).record().state).toBe("expired");
  });

  it("keeps an accepted challenge accepted after the expiry time", () => {
    const settled = challenge.accept().settle(challenge.record().expiresAt + 1);
    expect(settled.record().state).toBe("accepted");
  });
});

describe("Challenge.assertReplayable", () => {
  it("accepts a replay for the open challenge with current revisions", () => {
    expect(() => challenge.assertReplayable(submission, ladder)).not.toThrow();
  });

  it("rejects a seed issued to another caller as seed.invalid", () => {
    const other = { ...submission, callerId: "b" };
    expect(() => challenge.assertReplayable(other, ladder)).toThrow(
      rejects(ReplayProblem.SEED_INVALID),
    );
  });

  it("rejects a seed that was not issued as seed.invalid", () => {
    const other = { ...submission, seed: 10 };
    expect(() => challenge.assertReplayable(other, ladder)).toThrow(
      rejects(ReplayProblem.SEED_INVALID),
    );
  });

  it("rejects a seed with an accepted replay as seed.used", () => {
    expect(() => challenge.accept().assertReplayable(submission, ladder)).toThrow(
      rejects(ReplayProblem.SEED_USED),
    );
  });

  it("rejects a replay after the window as challenge.expired", () => {
    const late = { ...submission, now: challenge.record().expiresAt };
    expect(() => challenge.assertReplayable(late, ladder)).toThrow(rejects(ReplayProblem.EXPIRED));
  });

  it("rejects a replay naming other revisions as revision.mismatch", () => {
    const other = { ...pinned, opponent: new PinnedRevision("theirs", 4) };
    expect(() => challenge.assertReplayable({ ...submission, pinned: other }, ladder)).toThrow(
      rejects(ReplayProblem.MISMATCH),
    );
  });

  it("rejects a replay naming other items as revision.mismatch", () => {
    const other = { ...pinned, challenger: new PinnedRevision("else", 2) };
    expect(() => challenge.assertReplayable({ ...submission, pinned: other }, ladder)).toThrow(
      rejects(ReplayProblem.MISMATCH),
    );
  });

  it("rejects a superseded challenger revision as revision.superseded", () => {
    const moved = { ...ladder, challenger: listing({ ...base, currentRevision: 3 }) };
    expect(() => challenge.assertReplayable(submission, moved)).toThrow(
      rejects(ReplayProblem.SUPERSEDED),
    );
  });

  it("rejects an opponent that left the ladder as revision.superseded", () => {
    const gone = {
      ...ladder,
      opponent: listing({ ...base, currentRevision: 5 }, { status: "banned" }),
    };
    expect(() => challenge.assertReplayable(submission, gone)).toThrow(
      rejects(ReplayProblem.SUPERSEDED),
    );
  });
});

type Step = { readonly kind: "accept" } | { readonly kind: "settle"; readonly now: number };
const steps = fc.array(
  fc.oneof(
    fc.constant({ kind: "accept" } as Step),
    fc.integer({ min: 0, max: 1_300_000 }).map((now) => ({ kind: "settle", now }) as Step),
  ),
  { maxLength: 12 },
);
const run = (applied: readonly Step[]) =>
  applied.reduce(
    (current, step) => (step.kind === "accept" ? current.accept() : current.settle(step.now)),
    challenge,
  );
const identifiers = fc.stringMatching(/^[a-z]{1,8}$/);
const revisions = fc.integer({ min: 1, max: 1_000_000 });
describe("RankedChallenge lifecycle properties", () => {
  it("keeps its pinned revisions through any sequence of accepts and settles", () => {
    fc.assert(
      fc.property(steps, (applied) => {
        expect(run(applied).record().pinned).toEqual(challenge.record().pinned);
      }),
    );
  });
  it("never leaves a final state once it has accepted or expired", () => {
    fc.assert(
      fc.property(steps, steps, (before, after) => {
        const reached = run(before).record().state;
        fc.pre(reached !== "open");
        expect(run([...before, ...after]).record().state).toBe(reached);
      }),
    );
  });
  it("only expires, never accepts, once an open challenge is past its window", () => {
    fc.assert(
      fc.property(fc.integer({ min: 600_000, max: 5_000_000 }), (now) => {
        expect(challenge.settle(now).accept().record().state).toBe("expired");
      }),
    );
  });
  it("accepts a replay at most once per seed", () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 599_999 }), (now) => {
        const accepted = challenge.accept();
        expect(() => accepted.assertReplayable({ ...submission, now }, ladder)).toThrow(
          rejects(ReplayProblem.SEED_USED),
        );
      }),
    );
  });
  it("rejects a seed issued to another caller or not issued, in every state", () => {
    fc.assert(
      fc.property(identifiers, fc.integer(), steps, (callerId, seed, applied) => {
        fc.pre(callerId !== "a" || seed !== 9);
        const other = { ...submission, callerId, seed };
        expect(() => run(applied).assertReplayable(other, ladder)).toThrow(
          rejects(ReplayProblem.SEED_INVALID),
        );
      }),
    );
  });
});
describe("RankedChallenge pinning properties", () => {
  it("rejects a replay naming any other item or revision as revision.mismatch", () => {
    fc.assert(
      fc.property(identifiers, revisions, (itemId, revision) => {
        fc.pre(itemId !== "theirs" || revision !== 5);
        const named = { ...pinned, opponent: new PinnedRevision(itemId, revision) };
        expect(() => challenge.assertReplayable({ ...submission, pinned: named }, ladder)).toThrow(
          rejects(ReplayProblem.MISMATCH),
        );
      }),
    );
  });
  it("rejects a replay as superseded when either side moved to another revision", () => {
    fc.assert(
      fc.property(revisions, fc.boolean(), (current, challengerSide) => {
        fc.pre(current !== (challengerSide ? 2 : 5));
        const moved = listing({ ...base, currentRevision: current });
        const sides = challengerSide
          ? { ...ladder, challenger: moved }
          : { ...ladder, opponent: moved };
        expect(() => challenge.assertReplayable(submission, sides)).toThrow(
          rejects(ReplayProblem.SUPERSEDED),
        );
      }),
    );
  });
  it("rejects a replay as superseded when either side left the ladder, whatever else changed", () => {
    const leaving = fc.constantFrom(
      { lifecycle: "unpublished" },
      { moderation: "hidden" },
      { moderation: "taken_down" },
      { visibility: "private" },
    ) as fc.Arbitrary<Partial<ItemFacts>>;
    fc.assert(
      fc.property(leaving, fc.boolean(), (change, challengerSide) => {
        const gone = listing({ ...base, currentRevision: challengerSide ? 2 : 5, ...change });
        const sides = challengerSide
          ? { ...ladder, challenger: gone }
          : { ...ladder, opponent: gone };
        expect(() => challenge.assertReplayable(submission, sides)).toThrow(
          rejects(ReplayProblem.SUPERSEDED),
        );
      }),
    );
  });
});
