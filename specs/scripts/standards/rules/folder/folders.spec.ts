import { describe, expect, it } from "vitest";
import { Folders } from "../../../../../scripts/standards/rules/folder/folders.ts";

const folders = new Folders(new Map([["src/core", { lead: "src/core/a.ts", size: 4 }]]));

describe("Folders", () => {
  it("gives the size of a folder for the file that leads it", () => {
    expect(folders.sizeLedBy("src/core/a.ts")).toBe(4);
  });

  it("gives zero for a file that does not lead its folder", () => {
    expect(folders.sizeLedBy("src/core/b.ts")).toBe(0);
  });

  it("gives zero for a folder it does not know", () => {
    expect(folders.sizeLedBy("src/other/a.ts")).toBe(0);
  });
});
