import { IdParams } from "@src/server/app/route/id-params";
import { describe, expect, it } from "vitest";

describe("IdParams", () => {
  it("accepts a path with one id", () => {
    expect(new IdParams().parse({ id: "bot-1" }).value()).toEqual({ id: "bot-1" });
  });
  it("rejects a path without an id", () => {
    expect(new IdParams().parse({}).isAccepted()).toBe(false);
  });
  it("rejects an id longer than an identifier", () => {
    expect(new IdParams().parse({ id: "x".repeat(65) }).isAccepted()).toBe(false);
  });
});
