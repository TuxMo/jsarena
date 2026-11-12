import { generateAppearance } from "@src/core/appearance/generator";
import { DIAGNOSTIC_KINDS } from "@src/core/contracts/decision";
import type { ArenaEvent } from "@src/core/contracts/event";
import type { PresentedActor } from "@src/core/renderer/presentation";
import {
  describeActor,
  describeChallengeVerdict,
  describeDiagnostic,
  describeDuelVerdict,
  describeEvent,
  describeHighlight,
  describeLook,
  languageName,
  languageOfCombatants,
  logLine,
  uiText,
} from "@src/core/ui/text";
import { describe, expect, it } from "vitest";

const names = new Map([
  ["hero", "You"],
  ["ghost", "Hungry Chaser"],
]);
const nameOf = (id: string) => names.get(id) ?? id;

describe("describeEvent", () => {
  it.each<[string, ArenaEvent, string]>([
    [
      "a move",
      {
        kind: "moved",
        actorId: "hero",
        direction: "east",
        from: { x: 0, y: 0 },
        to: { x: 1, y: 0 },
      },
      "You moved east to (1, 0).",
    ],
    [
      "a move into a wall",
      {
        kind: "move-blocked",
        actorId: "hero",
        direction: "north",
        cell: { x: 1, y: 0 },
        reason: "wall",
      },
      "You tried to move north, but a wall is in the way at (1, 0).",
    ],
    [
      "a move off the map",
      {
        kind: "move-blocked",
        actorId: "hero",
        direction: "west",
        cell: { x: -1, y: 0 },
        reason: "edge",
      },
      "You tried to move west, but that is the edge of the map at (-1, 0).",
    ],
    [
      "a move into another monster",
      {
        kind: "move-blocked",
        actorId: "hero",
        direction: "east",
        cell: { x: 2, y: 0 },
        reason: "occupied",
      },
      "You tried to move east, but another monster is standing there at (2, 0).",
    ],
    [
      "a trap",
      { kind: "trap-triggered", actorId: "hero", cell: { x: 3, y: 0 }, damage: 1, health: 9 },
      "You stepped on a trap at (3, 0) and lost 1 health (9 left).",
    ],
    [
      "an attack",
      { kind: "attacked", actorId: "hero", targetId: "ghost", damage: 2, health: 6 },
      "You attacked Hungry Chaser for 2 damage (6 health left).",
    ],
    [
      "an attack out of reach",
      { kind: "attack-rejected", actorId: "ghost", targetId: "hero", reason: "not-adjacent" },
      "Hungry Chaser tried to attack You, but that target is not adjacent. Attacks reach one step.",
    ],
    [
      "an attack on nobody",
      { kind: "attack-rejected", actorId: "hero", targetId: "phantom", reason: "unknown" },
      "You tried to attack phantom, but no enemy has that ID.",
    ],
    [
      "an attack on itself",
      { kind: "attack-rejected", actorId: "hero", targetId: "hero", reason: "self" },
      "You tried to attack You, but a monster cannot attack itself.",
    ],
    [
      "an attack on the fallen",
      { kind: "attack-rejected", actorId: "hero", targetId: "ghost", reason: "defeated" },
      "You tried to attack Hungry Chaser, but that target is already defeated.",
    ],
    ["a defeat", { kind: "defeated", actorId: "ghost" }, "Defeated: Hungry Chaser."],
    ["the player's defeat", { kind: "defeated", actorId: "hero" }, "Defeated: You."],
    ["a wait", { kind: "waited", actorId: "hero" }, "You waited."],
    [
      "an invalid action",
      {
        kind: "action-invalid",
        actorId: "hero",
        diagnostic: { kind: "invalid-result", detail: "unknown-direction" },
      },
      'You returned an action the arena does not understand and waited instead. direction must be "north", "east", "south", or "west".',
    ],
    [
      "a fault",
      { kind: "faulted", actorId: "hero", diagnostic: { kind: "timeout", detail: "250" } },
      "You stopped. The strategy ran out of time.",
    ],
  ])("describes %s", (_description, event, line) => {
    void _description;
    expect(describeEvent(event, nameOf)).toBe(line);
  });

  it("uses the acting monster's language for advice", () => {
    const event = {
      kind: "action-invalid" as const,
      actorId: "hero",
      diagnostic: { kind: "unsupported-result" as const, detail: "decide" },
    };
    expect([
      describeEvent(event, nameOf, () => "javascript"),
      describeEvent(event, nameOf),
    ]).toEqual([
      "You returned an action the arena does not understand and waited instead. Remove async and await, and return the action object directly.",
      "You returned an action the arena does not understand and waited instead. Return the action directly instead of waiting for it.",
    ]);
  });
});

describe("describeDiagnostic", () => {
  it.each(Object.values(DIAGNOSTIC_KINDS))(
    "explains %s with a title, an explanation, and a recovery step",
    (kind) => {
      const text = describeDiagnostic({ kind, detail: "x" });
      expect([
        text.title.length > 0,
        text.explanation.length > 0,
        text.recovery.length > 0,
      ]).toEqual([true, true, true]);
    },
  );

  it("uses the specific problem as the recovery step for an invalid result", () => {
    expect(describeDiagnostic({ kind: "invalid-result", detail: "invalid-target" }).recovery).toBe(
      "target must be the ID of an enemy, such as state.enemies[0].id.",
    );
  });

  it("falls back to general advice for an unrecognized invalid-result detail", () => {
    expect(describeDiagnostic({ kind: "invalid-result", detail: "mystery" }).recovery).toBe(
      'Return an object like { type: "wait" }.',
    );
  });

  it("points to the line the problem was found on", () => {
    expect(
      describeDiagnostic({ kind: "runtime-error", detail: "TypeError: x", line: 7 }).location,
    ).toBe("Line 7");
  });

  it("explains a problem in language-neutral words when the language is unknown", () => {
    expect(describeDiagnostic({ kind: "syntax-error", detail: "x" }, "python").explanation).toBe(
      "The code has a syntax error, so nothing ran.",
    );
  });

  it("uses a language's own words where it has them", () => {
    const text = describeDiagnostic({ kind: "missing-entry", detail: "decide" }, "javascript");
    expect([text.title, text.recovery]).toEqual([
      "There is no decide function",
      'Add function decide(state) { return { type: "wait" }; } and build from there.',
    ]);
  });

  it("gives no location when the line is unknown", () => {
    expect(describeDiagnostic({ kind: "timeout", detail: "250" }).location).toBeUndefined();
  });
});

describe("describeChallengeVerdict", () => {
  it("explains a lesson failure", () => {
    expect(describeChallengeVerdict({ passed: false, reason: "stepped-on-trap" })).toBe(
      "Stepped on a trap.",
    );
  });
});

describe("describeDuelVerdict", () => {
  it("names the opponent when it is the last monster standing", () => {
    expect(
      describeDuelVerdict({ winnerId: "ghost", reason: "last-standing" }, "hero", nameOf),
    ).toBe("Hungry Chaser wins as the last monster standing.");
  });

  it("speaks to the player when the player wins", () => {
    expect(describeDuelVerdict({ winnerId: "hero", reason: "last-standing" }, "hero", nameOf)).toBe(
      "You win as the last monster standing.",
    );
  });

  it("names a win on health at the round limit", () => {
    expect(
      describeDuelVerdict({ winnerId: "ghost", reason: "higher-health" }, "hero", nameOf),
    ).toBe("Hungry Chaser wins on remaining health at the round limit.");
  });

  it("describes a draw on equal health", () => {
    expect(
      describeDuelVerdict({ winnerId: undefined, reason: "equal-health" }, "hero", nameOf),
    ).toBe("Draw: equal health at the round limit.");
  });

  it("describes a draw with no survivors", () => {
    expect(
      describeDuelVerdict({ winnerId: undefined, reason: "no-survivors" }, "hero", nameOf),
    ).toBe("Draw: neither monster is still standing.");
  });
});

describe("describeLook", () => {
  const base = generateAppearance({ seed: 1, generatorVersion: 1 });

  it("describes palette, silhouette, eyes, and mouth", () => {
    expect(
      describeLook({
        ...base,
        paletteId: "bog",
        silhouette: "imp",
        eyes: "tall",
        mouth: "fangs",
        accessory: "none",
      }),
    ).toBe("a bog-green imp with tall eyes and a fanged mouth");
  });

  it("mentions an accessory when there is one", () => {
    expect(
      describeLook({
        ...base,
        paletteId: "bone",
        silhouette: "skeleton",
        eyes: "hollow",
        mouth: "teeth",
        accessory: "hat",
      }),
    ).toBe("a bone-white skeleton with hollow eyes and a toothy mouth, wearing a witch hat");
  });

  it("says when a monster is shown with a stand-in look", () => {
    expect(describeLook(generateAppearance({ seed: 1, generatorVersion: 42 }))).toBe(
      "a stand-in look, because this monster was made by a different version of JS Arena",
    );
  });
});

describe("describeActor", () => {
  const actor: PresentedActor = {
    actorId: "hero",
    role: "player",
    label: "You",
    appearance: { seed: 1, generatorVersion: 1 },
    position: { x: 2, y: 3 },
    health: 8,
    maxHealth: 10,
    status: "active",
    expression: "focused",
    gaze: { x: 0, y: 0 },
  };

  it("states position, health, and expression", () => {
    expect(describeActor(actor)).toBe("You at column 2, row 3, health 8 of 10, looking focused.");
  });

  it("adds that a monster is defeated", () => {
    expect(describeActor({ ...actor, status: "defeated" })).toBe(
      "You at column 2, row 3, health 8 of 10, looking focused. Defeated.",
    );
  });

  it("adds that a monster was stopped by an error", () => {
    expect(describeActor({ ...actor, status: "faulted" })).toBe(
      "You at column 2, row 3, health 8 of 10, looking focused. Stopped by an error.",
    );
  });
});

describe("uiText", () => {
  it("fills named placeholders", () => {
    expect(uiText("Turn {index} of {total}", { index: 2, total: 9 })).toBe("Turn 2 of 9");
  });

  it("leaves a placeholder without a value visible rather than printing undefined", () => {
    expect(uiText("Hello {name}")).toBe("Hello {name}");
  });
});

describe("describeHighlight", () => {
  it("names a marked cell", () => {
    expect(describeHighlight({ x: 4, y: 1 })).toBe("Marked cell: column 4, row 1.");
  });
});
describe("languageName", () => {
  it("names a supported language for players", () => {
    expect(languageName("javascript")).toBe("JavaScript");
  });
  it("falls back to the language ID for a language without a display name", () => {
    expect(languageName("python")).toBe("python");
  });
});

describe("logLine", () => {
  it("labels a JavaScript log line the way JavaScript writes it", () => {
    expect(logLine("thinking", "javascript")).toBe("console.log: thinking");
  });
  it("labels a log line neutrally for a language without its own label", () => {
    expect(logLine("thinking", undefined)).toBe("Logged: thinking");
  });
});

describe("languageOfCombatants", () => {
  it("finds each combatant's language and nothing for others", () => {
    const appearance = { seed: 1, generatorVersion: 1 };
    const languageOf = languageOfCombatants([
      { actorId: "hero", role: "player", appearance, language: "javascript" },
      { actorId: "bat", role: "dummy", appearance },
    ]);
    expect([languageOf("hero"), languageOf("bat"), languageOf("ghost")]).toEqual([
      "javascript",
      undefined,
      undefined,
    ]);
  });
});
