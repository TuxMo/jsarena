import type { TurnRecord } from "@src/core/contracts/turn";
import { EventDescriber } from "@src/core/ui/text/events";
import { ConsoleLine, KeyedList, TurnSummary } from "@src/core/ui/turn-log";
import { describe, expect, it } from "vitest";

const turn: TurnRecord = {
  round: 3,
  actorId: "hero",
  decision: { kind: "action", action: { type: "wait" } },
  logs: [],
  events: [{ kind: "waited", actorId: "hero" }],
};

describe("KeyedList", () => {
  it("numbers repeated names so each entry keeps its own key", () => {
    const keys = new KeyedList(["a", "b", "a"], (item) => item).keyed();
    expect(keys.map(({ key }) => key)).toEqual(["a#1", "b#1", "a#2"]);
  });
});

describe("ConsoleLine", () => {
  it("shows an ordinary line as written", () => {
    expect(new ConsoleLine("thinking").shown()).toBe("thinking");
  });

  it("names a dropped log tail in words", () => {
    expect(new ConsoleLine("[jsarena:logs-truncated]").shown()).toBe(
      "later lines were dropped to stay within the log limit",
    );
  });
});

describe("TurnSummary", () => {
  it("summarises the newest turn with its round", () => {
    const describer = new EventDescriber((id) => id);
    expect(new TurnSummary([turn], describer).text()).toBe("Round 3: hero waited.");
  });
});
