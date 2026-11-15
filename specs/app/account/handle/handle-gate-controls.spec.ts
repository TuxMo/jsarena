import { HandleEntry } from "@src/app/account/handle/handle-gate-controls";
import {
  ClaimedHandle,
  type HandleStanding,
  UnclaimedHandle,
  UnknownHandle,
} from "@src/app/account/handle/handle-standing";
import { Flag, FlagControls } from "@src/app/state/flag";
import { describe, expect, it } from "vitest";

function beginWith(standing: HandleStanding) {
  const raised: Flag[] = [];
  let ready = 0;
  const asking = new FlagControls(Flag.LOWERED, (next) => raised.push(next));
  new HandleEntry(standing, () => {
    ready += 1;
  }).begin(asking);
  return { raised, ready };
}

describe("HandleEntry", () => {
  it("asks for a handle when the player has none", () => {
    expect(beginWith(new UnclaimedHandle())).toEqual({ raised: [Flag.RAISED], ready: 0 });
  });

  it("goes ahead when the player already has a handle", () => {
    expect(beginWith(new ClaimedHandle("ada"))).toEqual({ raised: [], ready: 1 });
  });

  it("goes ahead while the handle is still unknown", () => {
    expect(beginWith(new UnknownHandle())).toEqual({ raised: [], ready: 1 });
  });
});
