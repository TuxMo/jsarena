import { relative } from "node:path";

export const METRICS = ["statements", "branches", "functions", "lines"] as const;

export type Metric = (typeof METRICS)[number];

export type Measure = {
  readonly covered: number;
  readonly total: number;
  readonly percent: number;
};

export type Measures = Readonly<Record<Metric, Measure>>;

export type FileCoverage = { readonly path: string; readonly measures: Measures };

export type FolderCoverage = { readonly folder: string; readonly measures: Measures };

export type Coverage = { readonly totals: Measures; readonly files: readonly FileCoverage[] };

type RawMeasure = { readonly covered: number; readonly total: number };

const TOTAL_KEY = "total";

const FULL = 100;

const PERCENT_PRECISION = 100;

const FOLDER_DEPTH = 2;

export function readCoverage(summary: unknown, root: string): Coverage {
  const entries = entriesOf(summary);
  const files = [...entries]
    .filter(([key]) => key !== TOTAL_KEY)
    .map(([key, raw]) => ({ path: relative(root, key), measures: measuresOf(raw) }));
  return { totals: measuresOf(entries.get(TOTAL_KEY)), files: files.sort(byPath) };
}

export function incomplete(files: readonly FileCoverage[]): FileCoverage[] {
  return files.filter(({ measures }) => METRICS.some((metric) => measures[metric].percent < FULL));
}

export function groupByFolder(files: readonly FileCoverage[]): FolderCoverage[] {
  const folders = Map.groupBy(files, ({ path }) => folderOf(path));
  const sums = [...folders].map(([folder, members]) => ({ folder, measures: sumOf(members) }));
  return sums.sort((first, second) => first.folder.localeCompare(second.folder));
}

function entriesOf(summary: unknown): Map<string, unknown> {
  const isSummary = typeof summary === "object" && summary !== null && TOTAL_KEY in summary;
  if (!isSummary) {
    throw new Error("The data is not a coverage summary");
  }
  return new Map(Object.entries(summary));
}

function measuresOf(raw: unknown): Measures {
  const fields = raw as Readonly<Record<Metric, RawMeasure>>;
  const entries = METRICS.map((metric) => [metric, measureOf(fields[metric])]);
  return Object.fromEntries(entries) as Measures;
}

function measureOf({ covered, total }: RawMeasure): Measure {
  const percent = total === 0 ? FULL : (covered / total) * FULL;
  return { covered, total, percent: Math.round(percent * PERCENT_PRECISION) / PERCENT_PRECISION };
}

function sumOf(members: readonly FileCoverage[]): Measures {
  const entries = METRICS.map((metric) => [metric, measureOf(added(members, metric))]);
  return Object.fromEntries(entries) as Measures;
}

function added(members: readonly FileCoverage[], metric: Metric): RawMeasure {
  const sum = (field: keyof RawMeasure) =>
    members.reduce((total, { measures }) => total + measures[metric][field], 0);
  return { covered: sum("covered"), total: sum("total") };
}

function folderOf(path: string): string {
  return path.split("/").slice(0, -1).slice(0, FOLDER_DEPTH).join("/");
}

function byPath(first: FileCoverage, second: FileCoverage): number {
  return first.path.localeCompare(second.path);
}
