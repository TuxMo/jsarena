import { ChallengeRequest } from "@src/server/matches/requests";
import { describe, expect, it } from "vitest";

describe("ChallengeRequest", () => {
  it("rejects a body that names anything but the two item ids", () => {
    const body = { ownItemId: "a", opponentItemId: "b", draft: "c" };
    expect(new ChallengeRequest().parse(body).isAccepted()).toBe(false);
  });
});
