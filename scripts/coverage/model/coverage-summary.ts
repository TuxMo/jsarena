import { relative } from "node:path";
import { Coverage } from "./coverage.ts";
import { CoverageRow } from "./coverage-row.ts";
import type { Measures } from "./measures.ts";
import { Metrics, type RawMeasures } from "./metrics.ts";
export class CoverageSummary {
  private static readonly TOTAL_KEY = "total";
  private static readonly NOT_A_SUMMARY = "The data is not a coverage summary";
  private readonly summary: unknown;
  private readonly root: string;
  constructor(summary: unknown, root: string) {
    this.summary = summary;
    this.root = root;
  }
  coverage(): Coverage {
    const entries = this.entries();
    const members = [...entries].filter(([key]) => key !== CoverageSummary.TOTAL_KEY);
    const files = members.map(([key, raw]) => this.rowOf(key, raw));
    files.sort((first, second) => first.compareTo(second));
    return new Coverage(this.measuresOf(entries.get(CoverageSummary.TOTAL_KEY)), files);
  }
  private entries(): Map<string, unknown> {
    const isSummary = typeof this.summary === "object" && this.summary !== null;
    if (!isSummary || !(CoverageSummary.TOTAL_KEY in (this.summary as object))) {
      throw new Error(CoverageSummary.NOT_A_SUMMARY);
    }
    return new Map(Object.entries(this.summary as object));
  }
  private rowOf(key: string, raw: unknown): CoverageRow {
    return new CoverageRow(relative(this.root, key), this.measuresOf(raw));
  }
  private measuresOf(raw: unknown): Measures {
    return Metrics.standard().read(raw as RawMeasures);
  }
}
