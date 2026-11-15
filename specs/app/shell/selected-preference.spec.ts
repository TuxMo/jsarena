import { SelectedPreference } from "@src/app/shell/selected-preference";
import type { ChangeEvent } from "react";
import { describe, expect, it } from "vitest";

const choosing = (value: string) =>
  new SelectedPreference({ target: { value } } as ChangeEvent<HTMLSelectElement>);
describe("SelectedPreference", () => {
  it("names a motion preference the page offers", () => {
    expect(choosing("reduced").name()).toBe("reduced");
  });
  it("follows the system when the chosen text is not a known preference", () => {
    expect(choosing("sideways").name()).toBe("system");
  });
});
