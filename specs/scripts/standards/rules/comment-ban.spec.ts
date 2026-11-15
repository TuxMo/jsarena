import { describe, expect, it } from "vitest";
import { CommentBan } from "../../../../scripts/standards/rules/comment-ban.ts";
import { SourceFile } from "../../../../scripts/standards/syntax/source-file.ts";

const found = (text: string) => new CommentBan().check(new SourceFile("src/a.ts", text).parse());

describe("CommentBan", () => {
  it("reports a line comment at its line", () => {
    expect(found("let a;\n// note").lines()).toEqual([
      expect.stringMatching(/^src\/a\.ts:2 comment /),
    ]);
  });

  it("reports a block comment", () => {
    expect(found("/* note */\nlet a;").lines()).toHaveLength(1);
  });

  it("accepts code with no comments and text that only looks like one", () => {
    expect(found('const url = "https://example.com";').isEmpty()).toBe(true);
  });
});
