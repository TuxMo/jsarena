export class Place {
  readonly file: string;
  readonly line: number;
  constructor(file: string, line: number) {
    this.file = file;
    this.line = line;
  }
  describe(): string {
    return `${this.file}:${this.line}`;
  }
  compareTo(other: Place): number {
    const byFile = this.file.localeCompare(other.file);
    return byFile === 0 ? this.line - other.line : byFile;
  }
}
