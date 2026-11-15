import { describe, expect, it } from "vitest";
import { CommentBan } from "../../../../scripts/standards/rules/comment-ban.ts";
import { ProductionOnly } from "../../../../scripts/standards/rules/production-only.ts";
import { SourceFile } from "../../../../scripts/standards/syntax/source-file.ts";

const found = (path: string) =>
  new ProductionOnly(new CommentBan()).check(new SourceFile(path, "// note").parse()).lines();

describe("ProductionOnly", () => {
  it("applies its rule to a production file", () => {
    expect(found("src/a.ts")).toHaveLength(1);
  });

  it("skips its rule for a spec file", () => {
    expect(found("specs/a.spec.ts")).toEqual([]);
  });
});
