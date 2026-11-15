import {
  ChallengeOfferResponse,
  MatchResultResponse,
  RedactableSourceShape,
} from "@src/core/responses/match";
import { describe, expect, it } from "vitest";

const offer = {
  challengeId: "c1",
  seed: 7,
  expiresAt: 1,
  challenger: { itemId: "a", revision: 1 },
  opponent: { itemId: "b", revision: 2, language: "javascript", source: "x" },
};

describe("RedactableSourceShape", () => {
  it("accepts an absent source so a redacted view still validates", () => {
    expect(new RedactableSourceShape().parse(undefined).value()).toBeUndefined();
  });

  it("rejects a source over the strategy limit", () => {
    expect(new RedactableSourceShape().parse("x".repeat(32_769)).isAccepted()).toBe(false);
  });
});

describe("ChallengeOfferResponse", () => {
  it("accepts an offer with a source and one with the source removed", () => {
    const redacted = { ...offer, opponent: { ...offer.opponent, source: undefined } };
    expect([
      new ChallengeOfferResponse().parse(offer).isAccepted(),
      new ChallengeOfferResponse().parse(redacted).isAccepted(),
    ]).toEqual([true, true]);
  });

  it("rejects an offer with a fractional seed", () => {
    expect(new ChallengeOfferResponse().parse({ ...offer, seed: 1.5 }).isAccepted()).toBe(false);
  });
});

describe("MatchResultResponse", () => {
  const result = {
    matchId: "m",
    verification: "submitted",
    winner: "draw",
    engineVersion: 1,
    challengerDelta: 0,
  };

  it("accepts a submitted result", () => {
    expect(new MatchResultResponse().parse(result).isAccepted()).toBe(true);
  });

  it.each([
    ["an unknown verification", { ...result, verification: "trusted" }],
    ["a delta beyond the K-factor", { ...result, challengerDelta: 33 }],
  ])("rejects %s", (_label, candidate) => {
    expect(new MatchResultResponse().parse(candidate).isAccepted()).toBe(false);
  });
});
