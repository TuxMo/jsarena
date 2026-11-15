import { describe, expect, it } from "vitest";
import { SpecLocation } from "../../../../../scripts/standards/rules/module/spec-location.ts";
import { SourceFile } from "../../../../../scripts/standards/syntax/source-file.ts";

const found = (path: string) => new SpecLocation().check(new SourceFile(path, "").parse()).lines();
describe("SpecLocation", () => {
  it("reports a spec file outside the specs folder at line 1", () => {
    expect(found("src/a.spec.ts")).toEqual([
      expect.stringMatching(/^src\/a\.spec\.ts:1 spec-location /),
    ]);
  });
  it("reports a browser spec outside the specs folder", () => {
    expect(found("scripts/a.browser.spec.tsx")).toHaveLength(1);
  });
  it("accepts a spec under the specs folder", () => {
    expect(found("specs/a.spec.ts")).toEqual([]);
  });
  it("accepts a production file whose folder is named specs below src", () => {
    expect(found("src/core/specs/helpers.ts")).toEqual([]);
  });
});
