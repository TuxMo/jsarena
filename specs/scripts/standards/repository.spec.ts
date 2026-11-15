import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { Allowlist } from "../../../scripts/standards/allowlist/allowlist.ts";
import { Checker } from "../../../scripts/standards/checker.ts";
import { ProjectFiles } from "../../../scripts/standards/project-files.ts";

const root = fileURLToPath(new URL("../../../", import.meta.url));
const allowlist = Allowlist.fromFile(
  fileURLToPath(new URL("../../../scripts/standards/allowlist/allowlist.json", import.meta.url)),
);

const violationsIn = (path: string) => {
  const files = new ProjectFiles(root);
  const sources = files.sources([path]);
  const folders = files.folders(sources.map((source) => source.path()));
  return Checker.standard(allowlist).check(sources, folders).lines();
};

describe("the standards checker's own files", () => {
  it.each(["scripts/standards", "specs/scripts/standards"])(
    "have no violation of the standards it enforces in %s",
    (path) => {
      expect(violationsIn(path)).toEqual([]);
    },
  );
});
