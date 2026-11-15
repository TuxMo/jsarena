import { AccountId } from "@src/core/identity/account-id";
import { ProposedChallenge } from "@src/server/matches/challenge/admission";
import { Matchup } from "@src/server/matches/challenge/matchup";
import { Bot, type BotRow } from "@src/server/matches/store/bot";
import { Player } from "@src/server/matches/store/player";
import { describe, expect, it } from "vitest";

const bot = (overrides: Partial<BotRow>): Bot =>
  new Bot({
    itemId: "item",
    ownerId: "owner",
    visibility: "public",
    lifecycle: "active",
    moderation: "visible",
    currentRevision: 1,
    ownerStatus: "active",
    language: "javascript",
    source: "x",
    ...overrides,
  });
const player = (handle: string | null = "ada", status: "active" | "banned" = "active") =>
  new Player(AccountId.parse("me"), { handle, status });
const proposal = (
  overrides: { player?: Player; own?: Bot; opponent?: Bot } = {},
): ProposedChallenge => {
  const own = overrides.own ?? bot({ itemId: "mine", ownerId: "me" });
  const opponent = overrides.opponent ?? bot({ itemId: "theirs", ownerId: "them" });
  return new ProposedChallenge(overrides.player ?? player(), new Matchup(own, opponent));
};
const refusal = (code: string) => expect.objectContaining({ code });
const admit = (candidate: ProposedChallenge) => () => candidate.assertAdmitted();

describe("ProposedChallenge", () => {
  it("finds no problem for two public Ladder bots of different owners", () => {
    expect(admit(proposal())).not.toThrow();
  });

  it("asks for a handle when the caller has none", () => {
    expect(admit(proposal({ player: player(null) }))).toThrow(refusal("handle.required"));
  });

  it("reports not-found when the own item belongs to someone else", () => {
    const own = bot({ itemId: "mine", ownerId: "stranger" });
    expect(admit(proposal({ own }))).toThrow(refusal("not-found"));
  });

  it("rejects a challenge against a bot of the same owner", () => {
    const opponent = bot({ itemId: "other-of-mine", ownerId: "me" });
    expect(admit(proposal({ opponent }))).toThrow(refusal("self-challenge"));
  });

  it("rejects a banned caller as an unavailable account", () => {
    expect(admit(proposal({ player: player("ada", "banned") }))).toThrow(
      refusal("account.unavailable"),
    );
  });

  it("rejects a banned opponent owner as an unavailable account", () => {
    const opponent = bot({ ownerId: "them", ownerStatus: "banned" });
    expect(admit(proposal({ opponent }))).toThrow(refusal("account.unavailable"));
  });

  it("rejects a private opponent as not public", () => {
    const opponent = bot({ ownerId: "them", visibility: "private" });
    expect(admit(proposal({ opponent }))).toThrow(refusal("challenge.not-public"));
  });

  it("rejects a private own item as not public", () => {
    const own = bot({ ownerId: "me", visibility: "private" });
    expect(admit(proposal({ own }))).toThrow(refusal("challenge.not-public"));
  });

  it.each([
    ["unpublished", { lifecycle: "unpublished" }],
    ["hidden", { moderation: "hidden" }],
    ["taken down", { moderation: "taken_down" }],
  ] as const)("rejects a %s opponent as not on the ladder", (_label, change) => {
    const opponent = bot({ ownerId: "them", ...change });
    expect(admit(proposal({ opponent }))).toThrow(refusal("challenge.not-on-ladder"));
  });

  it("rejects an own item that is not on the ladder", () => {
    const own = bot({ ownerId: "me", moderation: "hidden" });
    expect(admit(proposal({ own }))).toThrow(refusal("challenge.not-on-ladder"));
  });
});
