import { Accessory, EyeStyle, MouthStyle } from "@src/core/appearance/parts";
import { describe, expect, it } from "vitest";

type Member = { equals(other: unknown): boolean };
describe("appearance parts", () => {
  it.each<[string, Member, Member]>([
    ["EyeStyle", EyeStyle.ROUND, EyeStyle.TALL],
    ["MouthStyle", MouthStyle.GRIN, MouthStyle.TEETH],
    ["Accessory", Accessory.NONE, Accessory.HAT],
  ])("%s equals itself and no other member", (_vocabulary, member, other) => {
    void _vocabulary;
    expect([member.equals(member), member.equals(other)]).toEqual([true, false]);
  });
});
