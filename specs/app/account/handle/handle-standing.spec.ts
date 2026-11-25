import {
  ClaimedHandle,
  type HandleViews,
  UnclaimedHandle,
  UnknownHandle,
} from "@src/app/account/handle/handle-standing";
import EN from "@src/core/ui/locale/frame.en.json";
import { describe, expect, it } from "vitest";

const VIEWS: HandleViews<string> = {
  checking: () => "checking",
  unclaimed: () => "unclaimed",
  claimed: (handle) => `claimed ${handle}`,
};

const standings = () => [new UnknownHandle(), new UnclaimedHandle(), new ClaimedHandle("ada")];

describe("HandleStanding", () => {
  it("shows the view that matches what is known", () => {
    expect(standings().map((standing) => standing.show(VIEWS))).toEqual([
      "checking",
      "unclaimed",
      "claimed ada",
    ]);
  });

  it("labels the handle, or says there is none yet", () => {
    expect(standings().map((standing) => standing.label())).toEqual([
      EN.account.noHandle,
      EN.account.noHandle,
      `${EN.account.handleIs} ada`,
    ]);
  });

  it("is claimed only when a handle is held", () => {
    expect(standings().map((standing) => standing.isClaimed())).toEqual([false, false, true]);
  });

  it("offers its handle only when one is held", () => {
    expect(standings().map((standing) => standing.handleOrNone())).toEqual([
      undefined,
      undefined,
      "ada",
    ]);
  });
  it("learns a claimed handle or learns there is none", () => {
    expect([new UnknownHandle().learn("ada"), new ClaimedHandle("ada").learn(null)]).toStrictEqual([
      new ClaimedHandle("ada"),
      new UnclaimedHandle(),
    ]);
  });
});
