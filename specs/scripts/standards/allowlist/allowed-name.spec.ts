import { describe, expect, it } from "vitest";
import { AllowedName } from "../../../../scripts/standards/allowlist/allowed-name.ts";

const allowed = new AllowedName({ path: "\\.tsx$", name: "^[A-Z]" });
describe("AllowedName", () => {
  it("matches a path and a name that both fit their patterns", () => {
    expect(allowed.matches("src/view.tsx", "View")).toBe(true);
  });
  it("does not match when the path does not fit", () => {
    expect(allowed.matches("src/view.ts", "View")).toBe(false);
  });
  it("does not match when the name does not fit", () => {
    expect(allowed.matches("src/view.tsx", "view")).toBe(false);
  });
});
