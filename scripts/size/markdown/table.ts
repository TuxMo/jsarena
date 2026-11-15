import type { SizedFile } from "../build/sized-file.ts";
import type { Build } from "../build.ts";
import { GzipChange } from "./gzip-change.ts";
import { Kibibytes } from "./kibibytes.ts";
export class SizeTable {
  private static readonly HEADER = [
    "| File | Group | Raw | Gzip | Change |",
    "| --- | --- | ---: | ---: | ---: |",
  ];
  private static readonly NOT_AVAILABLE = "—";
  private readonly build: Build;
  private readonly base: Build | undefined;
  constructor(build: Build, base: Build | undefined) {
    this.build = build;
    this.base = base;
  }
  text(): string {
    const files = this.build.files();
    const rows = files.map((file) => this.row(file));
    const gone = this.base?.missingFrom(this.build) ?? [];
    return [...SizeTable.HEADER, ...rows, ...gone.map((file) => this.removedRow(file))].join("\n");
  }
  private row(file: SizedFile): string {
    const sizes = [file.rawBytes(), file.gzipBytes()].map((bytes) => new Kibibytes(bytes).text());
    return this.line([this.name(file), file.groupTitle(), ...sizes, this.changeOf(file)]);
  }
  private removedRow(file: SizedFile): string {
    const gone = [SizeTable.NOT_AVAILABLE, SizeTable.NOT_AVAILABLE, "removed"];
    return this.line([this.name(file), file.groupTitle(), ...gone]);
  }
  private changeOf(file: SizedFile): string {
    if (this.base === undefined) {
      return SizeTable.NOT_AVAILABLE;
    }
    const before = this.base.find(file);
    return before === undefined ? "new" : this.difference(file, before);
  }
  private difference(file: SizedFile, before: SizedFile): string {
    const change = new GzipChange(file.gzipBytes() - before.gzipBytes());
    return change.text() ?? "no change";
  }
  private name(file: SizedFile): string {
    return `\`${file.name()}\``;
  }
  private line(cells: readonly string[]): string {
    return `| ${cells.join(" | ")} |`;
  }
}
