import { BotNameGenerator } from "@src/core/identity/bot-name";
import { describe, expect, it } from "vitest";

describe("BotNameGenerator", () => {
  it("turns the same entropy into the same themed safe name", () => {
    const first = new BotNameGenerator(() => 0x1234_abcd).next();
    const second = new BotNameGenerator(() => 0x1234_abcd).next();
    expect([first, second]).toEqual(["Patient Phantom ABCD", "Patient Phantom ABCD"]);
  });

  it("keeps every generated name visible and within the bot-name limit", () => {
    const names = [0, 1, 17, 255, 65_535, 0xffff_ffff].map((value) =>
      new BotNameGenerator(() => value).next(),
    );
    expect(names.every((name) => name.length > 0 && name.length <= 48)).toBe(true);
    expect(names.every((name) => /^[A-Za-z]+ [A-Za-z]+ [0-9A-F]{4}$/.test(name))).toBe(true);
  });
});
