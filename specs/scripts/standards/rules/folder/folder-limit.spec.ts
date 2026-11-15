import { describe, expect, it } from "vitest";
import { FolderLimit } from "../../../../../scripts/standards/rules/folder/folder-limit.ts";
import { Folders } from "../../../../../scripts/standards/rules/folder/folders.ts";
import { SourceFile } from "../../../../../scripts/standards/syntax/source-file.ts";

const found = (size: number, path = "src/core/a.ts") => {
  const folders = new Folders(new Map([["src/core", { lead: "src/core/a.ts", size }]]));
  return new FolderLimit(folders).check(new SourceFile(path, "").parse());
};

describe("FolderLimit", () => {
  it("reports a folder with eleven files at line one of the folder", () => {
    expect(found(11).lines()).toEqual(["src/core:1 folder-size 11 files; the limit is 10"]);
  });

  it("accepts a folder with ten files", () => {
    expect(found(10).isEmpty()).toBe(true);
  });

  it("counts the folder of the file on its own", () => {
    expect(found(11, "src/other/a.ts").isEmpty()).toBe(true);
  });

  it("reports a crowded folder once, for the file that leads it", () => {
    expect(found(11, "src/core/b.ts").isEmpty()).toBe(true);
  });
});
