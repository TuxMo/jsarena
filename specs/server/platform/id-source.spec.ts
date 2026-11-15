import { SystemIdSource } from "@src/server/platform/id-source";
import { describe, expect, it } from "vitest";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
describe("SystemIdSource", () => {
  it("issues identifiers in the UUID format", () => {
    expect(new SystemIdSource().newId()).toMatch(UUID);
  });
  it("issues a different identifier each time", () => {
    const ids = new SystemIdSource();
    expect(ids.newId()).not.toBe(ids.newId());
  });
});
