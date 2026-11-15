import { Absent, Provided, Scope } from "@src/app/scope/scope";
import { describe, expect, it } from "vitest";

class TextScope extends Scope<string> {}
describe("Scope", () => {
  it("holds the value it was given", () => {
    expect(new TextScope("missing").held("ada").value()).toBe("ada");
  });
});
describe("Provided and Absent", () => {
  it("answers the provided value", () => {
    expect(new Provided(7).value()).toBe(7);
  });
  it("refuses to answer when absent", () => {
    expect(() => new Absent("nothing here").value()).toThrow("nothing here");
  });
});
