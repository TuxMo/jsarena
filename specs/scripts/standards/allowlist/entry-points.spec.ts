import { describe, expect, it } from "vitest";
import { EntryPoints } from "../../../../scripts/standards/allowlist/entry-points.ts";

const entries = new EntryPoints({ path: "^src/main\\.tsx$" });

describe("EntryPoints", () => {
  it("permits a path that matches the entry", () => {
    expect(entries.permits("src/main.tsx")).toBe(true);
  });

  it("does not permit another path", () => {
    expect(entries.permits("src/other.tsx")).toBe(false);
  });
});
