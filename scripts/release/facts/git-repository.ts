import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PackageManifest } from "./package-manifest.ts";
import { RepositoryTexts } from "./texts.ts";
import { TrackedFiles } from "./tracked-files.ts";

export class GitRepository {
  private static readonly TEXT_FILE =
    /\.(md|ts|tsx|js|json|jsonc|css|html|yaml|yml|txt)$|(^|\/)\.env/;
  private static readonly KIRO_IGNORED = [
    "ls-files",
    "--others",
    "--ignored",
    "--exclude-standard",
    "--",
    ".kiro",
  ];
  private readonly directory: string;

  constructor(directory: string) {
    this.directory = directory;
  }

  tracked(): TrackedFiles {
    return new TrackedFiles(this.paths(), this.lines(GitRepository.KIRO_IGNORED));
  }

  texts(): RepositoryTexts {
    const scripts = new PackageManifest(this.directory).scripts();
    return new RepositoryTexts(this.contents(this.paths()), scripts);
  }

  private paths(): string[] {
    const deleted = new Set(this.lines(["ls-files", "--deleted"]));
    const cached = this.lines(["ls-files", "--cached"]);
    return cached.filter((file) => !deleted.has(file));
  }

  private lines(args: readonly string[]): string[] {
    const output = execFileSync("git", args, { cwd: this.directory, encoding: "utf8" });
    const lines = output.split("\n");
    return lines.filter((line) => line.length > 0);
  }

  private contents(files: readonly string[]): Map<string, string> {
    const textFiles = files.filter((file) => GitRepository.TEXT_FILE.test(file));
    return new Map(textFiles.map((file) => [file, this.read(file)]));
  }

  private read(file: string): string {
    return readFileSync(join(this.directory, file), "utf8");
  }
}
