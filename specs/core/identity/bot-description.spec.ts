import { BotDescription } from "@src/core/identity/bot-description";
import type { IdentityRejected } from "@src/core/identity/identity-rejected";
import { IdentityProblem } from "@src/core/problems/code";
import { describe, expect, it } from "vitest";

describe("BotDescription", () => {
  it("accepts an empty optional description and trims surrounding space", () => {
    expect([
      BotDescription.of("  ").value(),
      BotDescription.of("  Guards the exit.  ").value(),
    ]).toEqual(["", "Guards the exit."]);
  });

  it("accepts 280 Unicode characters and refuses the next one", () => {
    expect(BotDescription.of("👻".repeat(280)).value()).toHaveLength(560);
    expect(() => BotDescription.of("👻".repeat(281))).toThrow(
      expect.objectContaining<Partial<IdentityRejected>>({
        code: IdentityProblem.DESCRIPTION_TOO_LONG,
      }),
    );
  });
});
