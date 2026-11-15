import { RequestTimeout } from "@src/app/api/deadline";
import { Challenges, Matches } from "@src/app/api/endpoints/challenges";
import { describe, expect, it } from "vitest";

const offer = {
  challengeId: "c1",
  seed: 42,
  expiresAt: 1000,
  challenger: { itemId: "i1", revision: 1 },
  opponent: { itemId: "i2", revision: 3, language: "javascript", source: "return 1;" },
};
const result = {
  matchId: "m1",
  verification: "submitted",
  winner: "challenger",
  engineVersion: 1,
  challengerDelta: 16,
};

describe("challenge endpoints", () => {
  it("opens a challenge with both item identifiers", () => {
    expect(Challenges.API.offer("i1", "i2").terms).toMatchObject({
      method: "POST",
      path: "/api/challenges",
      access: "session",
      body: { ownItemId: "i1", opponentItemId: "i2" },
      timeoutMilliseconds: RequestTimeout.STANDARD.milliseconds(),
    });
  });

  it("accepts an offer with the opponent source and with it withheld", () => {
    const shape = Challenges.API.offer("i1", "i2").response;
    const { source: _source, ...withheld } = offer.opponent;
    expect([
      shape.parse(offer).isAccepted(),
      shape.parse({ ...offer, opponent: withheld }).isAccepted(),
    ]).toEqual([true, true]);
  });

  it("rejects an offer with an unknown field", () => {
    expect(
      Challenges.API.offer("i1", "i2")
        .response.parse({ ...offer, token: "x" })
        .isAccepted(),
    ).toBe(false);
  });

  it("submits a replay under the encoded challenge with both pinned revisions", () => {
    const body = {
      replay: { schema: 1 },
      challenger: { itemId: "i1", revision: 1 },
      opponent: { itemId: "i2", revision: 3 },
    };
    expect(Challenges.API.submit("c 1", body).terms).toMatchObject({
      method: "POST",
      path: "/api/challenges/c%201/replay",
      access: "session",
      body,
    });
  });

  it("accepts each verification state and rejects an unknown one", () => {
    const shape = Matches.API.read("m1").response;
    const states = ["submitted", "verified", "voided", "other"];
    const accepted = states.map((verification) =>
      shape.parse({ ...result, verification }).isAccepted(),
    );
    expect(accepted).toEqual([true, true, true, false]);
  });

  it("reads a match result by its encoded identifier", () => {
    expect(Matches.API.read("m 1").terms).toMatchObject({
      method: "GET",
      path: "/api/matches/m%201",
    });
  });
});
