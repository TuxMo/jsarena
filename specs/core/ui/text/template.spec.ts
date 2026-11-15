import { Template } from "@src/core/ui/text/template";
import { describe, expect, it } from "vitest";

describe("Template", () => {
  it("fills named placeholders", () => {
    expect(new Template("Turn {index} of {total}").fill({ index: 2, total: 9 })).toBe(
      "Turn 2 of 9",
    );
  });

  it("leaves a placeholder without a value visible rather than printing undefined", () => {
    expect(new Template("Hello {name}").fill()).toBe("Hello {name}");
  });
});
