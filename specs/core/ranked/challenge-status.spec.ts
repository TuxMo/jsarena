import { ReplayProblem } from "@src/core/problems/code";
import { StoredChallengeStatus } from "@src/core/ranked/challenge-status";
import fc from "fast-check";
import { describe, expect, it } from "vitest";

const open = new StoredChallengeStatus("open").status();
const accepted = new StoredChallengeStatus("accepted").status();
const expired = new StoredChallengeStatus("expired").status();

describe("ChallengeStatus.accept", () => {
  it("moves an open challenge to accepted", () => {
    expect(open.accept().label()).toBe("accepted");
  });

  it("leaves an expired challenge expired", () => {
    expect(expired.accept().label()).toBe("expired");
  });
});

describe("ChallengeStatus.expire", () => {
  it("moves an open challenge to expired", () => {
    expect(open.expire().label()).toBe("expired");
  });

  it("leaves an accepted challenge accepted", () => {
    expect(accepted.expire().label()).toBe("accepted");
  });
});

describe("ChallengeStatus.assertOpen", () => {
  it("accepts an open challenge", () => {
    expect(() => open.assertOpen()).not.toThrow();
  });

  it("rejects an accepted challenge as seed.used", () => {
    expect(() => accepted.assertOpen()).toThrow(
      expect.objectContaining({ code: ReplayProblem.SEED_USED }),
    );
  });

  it("rejects an expired challenge as challenge.expired", () => {
    expect(() => expired.assertOpen()).toThrow(
      expect.objectContaining({ code: ReplayProblem.EXPIRED }),
    );
  });
});
describe("StoredChallengeStatus", () => {
  it("refuses a stored label it does not know", () => {
    expect(() => new StoredChallengeStatus("gone" as "open").status()).toThrow(RangeError);
  });
});

type Move = "accept" | "expire";
const moves = fc.array(fc.constantFrom<Move>("accept", "expire"), { maxLength: 10 });
describe("ChallengeStatus properties", () => {
  it("settles on the first move and ignores every later one", () => {
    fc.assert(
      fc.property(fc.constantFrom<Move>("accept", "expire"), moves, (first, later) => {
        const settled = open[first]();
        const final = later.reduce((status, move) => status[move](), settled);
        expect(final.label()).toBe(settled.label());
      }),
    );
  });
  it("never reopens whatever moves are made", () => {
    fc.assert(
      fc.property(moves, (applied) => {
        const final = applied.reduce((status, move) => status[move](), open);
        expect(applied.length === 0).toBe(final.label() === "open");
      }),
    );
  });
});
