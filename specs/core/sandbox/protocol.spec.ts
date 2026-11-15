import { EntryPoint, MessageType } from "@src/core/sandbox/protocol";
import { describe, expect, it } from "vitest";

describe("MessageType", () => {
  it("equals only the message type with the same name", () => {
    expect([
      MessageType.READY.equals(MessageType.READY),
      MessageType.READY.equals(MessageType.FAILED),
    ]).toEqual([true, false]);
  });
});
describe("EntryPoint", () => {
  it("names the function every strategy defines", () => {
    expect(EntryPoint.DECIDE.name).toBe("decide");
  });
  it("equals itself", () => {
    expect(EntryPoint.DECIDE.equals(EntryPoint.DECIDE)).toBe(true);
  });
});
