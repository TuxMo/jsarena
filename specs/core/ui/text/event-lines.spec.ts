import { EventLines } from "@src/core/ui/text/events";
import { CombatantLanguages } from "@src/core/ui/text/languages";
import { describe, expect, it } from "vitest";

describe("EventLines", () => {
  it("finds the line that tells each kind of event", () => {
    const line = EventLines.ALL.require("waited");
    const event = { kind: "waited" as const, actorId: "hero" };
    expect(line.text(event, () => "You", CombatantLanguages.NONE)).toBe("You waited.");
  });
});
