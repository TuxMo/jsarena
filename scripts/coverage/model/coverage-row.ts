import type { Measures } from "./measures.ts";
export class CoverageRow {
  private static readonly FOLDER_DEPTH = 2;
  private static readonly SEPARATOR = "/";
  readonly name: string;
  readonly measures: Measures;
  constructor(name: string, measures: Measures) {
    this.name = name;
    this.measures = measures;
  }
  isShort(): boolean {
    return !this.measures.isFull();
  }
  folder(): string {
    const parts = this.name.split(CoverageRow.SEPARATOR);
    const directories = parts.slice(0, -1);
    const shallow = directories.slice(0, CoverageRow.FOLDER_DEPTH);
    return shallow.join(CoverageRow.SEPARATOR);
  }
  compareTo(other: CoverageRow): number {
    return this.name.localeCompare(other.name);
  }
}
