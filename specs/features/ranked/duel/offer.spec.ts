import { specDuelReplay } from "@specs/helpers/game/duel";
import { ScriptedServer } from "@specs/helpers/platform/scripted-server";
import { Offer } from "@src/features/ranked/duel/offer";
import { describe, expect, it } from "vitest";

describe("Offer", () => {
  it("names the challenge and carries its seed", () => {
    const offer = new Offer(ScriptedServer.OFFER);
    expect([offer.id(), offer.seed()]).toEqual(["challenge-1", 4242]);
  });
  it("reads the opponent strategy from a public opponent", () => {
    expect(new Offer(ScriptedServer.OFFER).opponentStrategy()).toEqual({
      language: "javascript",
      source: "function decide() { return { type: 'wait' }; }",
    });
  });
  it("has no opponent strategy when the opponent source is hidden", () => {
    const { source: _hidden, ...hidden } = ScriptedServer.OFFER.opponent;
    expect(
      new Offer({ ...ScriptedServer.OFFER, opponent: hidden }).opponentStrategy(),
    ).toBeUndefined();
  });
  it("pins each side to its item and revision beside the replay", () => {
    const replay = specDuelReplay([]);
    expect(new Offer(ScriptedServer.OFFER).replayBody(replay)).toEqual({
      replay,
      challenger: { itemId: "own-item", revision: 2 },
      opponent: { itemId: "rival-item", revision: 5 },
    });
  });
});
