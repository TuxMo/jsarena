import type { Allowlist } from "./allowlist/allowlist.ts";
import { Checker } from "./checker.ts";
import { ProjectFiles } from "./project-files.ts";

export class StandardsCli {
  private readonly files: ProjectFiles;
  private readonly checker: Checker;

  constructor(root: string, allowlist: Allowlist) {
    this.files = new ProjectFiles(root);
    this.checker = Checker.standard(allowlist);
  }

  run(paths: readonly string[]): number {
    const sources = this.files.sources(paths);
    const folders = this.files.folders(sources.map((source) => source.path()));
    const violations = this.checker.check(sources, folders);
    process.stdout.write(violations.render());
    return violations.isEmpty() ? 0 : 1;
  }
}
