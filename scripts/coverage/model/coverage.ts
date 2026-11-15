import { CoverageRow } from "./coverage-row.ts";
import type { Measures } from "./measures.ts";
export class Coverage {
  readonly totals: Measures;
  readonly files: readonly CoverageRow[];
  constructor(totals: Measures, files: readonly CoverageRow[]) {
    this.totals = totals;
    this.files = files;
  }
  shortFiles(): CoverageRow[] {
    return this.files.filter((file) => file.isShort());
  }
  byFolder(): CoverageRow[] {
    const groups = Map.groupBy(this.files, (file) => file.folder());
    const rows = [...groups].map(
      ([folder, members]) => new CoverageRow(folder, this.summed(members)),
    );
    return rows.sort((first, second) => first.compareTo(second));
  }
  private summed(members: readonly CoverageRow[]): Measures {
    const all = members.map((member) => member.measures);
    return all.reduce((sum, next) => sum.plus(next));
  }
}
