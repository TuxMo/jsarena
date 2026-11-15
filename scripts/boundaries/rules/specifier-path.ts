import { dirname, join } from "node:path/posix";
export class SpecifierPath {
  private static readonly ALIAS_PREFIX = "@src/";
  private static readonly SOURCE_FOLDER = "src/";
  private static readonly RELATIVE_PREFIX = ".";
  private readonly from: string;
  private readonly specifier: string;
  constructor(from: string, specifier: string) {
    this.from = from;
    this.specifier = specifier;
  }
  resolved(): string {
    if (this.specifier.startsWith(SpecifierPath.ALIAS_PREFIX)) {
      const rest = this.specifier.slice(SpecifierPath.ALIAS_PREFIX.length);
      return join(SpecifierPath.SOURCE_FOLDER, rest);
    }
    return this.specifier.startsWith(SpecifierPath.RELATIVE_PREFIX)
      ? join(dirname(this.from), this.specifier)
      : this.specifier;
  }
}
