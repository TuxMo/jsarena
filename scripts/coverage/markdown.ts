import {
  type Coverage,
  type FileCoverage,
  groupByFolder,
  incomplete,
  METRICS,
  type Measures,
} from "./summary.ts";

const LABELS = {
  statements: "Statements",
  branches: "Branches",
  functions: "Functions",
  lines: "Lines",
} as const;

const SUMMARY_HEADER = ["| Metric | Covered | Total | Percent |", "| --- | ---: | ---: | ---: |"];

const BREAKDOWN_HEADER = (title: string) => [
  `| ${title} | ${METRICS.map((metric) => LABELS[metric]).join(" | ")} |`,
  `| --- |${METRICS.map(() => " ---: |").join("")}`,
];

export function coverageMarkdown({ totals, files }: Coverage): string {
  const sections = [
    "## Coverage",
    metricTable(totals),
    verdict(files),
    "### By folder",
    breakdown(
      "Folder",
      groupByFolder(files).map(({ folder, measures }) => [folder, measures]),
    ),
  ];
  return `${sections.join("\n\n")}\n`;
}

function metricTable(totals: Measures): string {
  const rows = METRICS.map((metric) => {
    const { covered, total, percent } = totals[metric];
    return `| ${LABELS[metric]} | ${covered} | ${total} | ${percent}% |`;
  });
  return [...SUMMARY_HEADER, ...rows].join("\n");
}

function verdict(files: readonly FileCoverage[]): string {
  const short = incomplete(files);
  return short.length === 0 ? allCovered(files.length) : fallingShort(short, files.length);
}

function allCovered(count: number): string {
  return count === 1 ? "The 1 file is fully covered." : `All ${count} files are fully covered.`;
}

function fallingShort(short: readonly FileCoverage[], count: number): string {
  const rows = short.map(({ path, measures }): [string, Measures] => [path, measures]);
  return [`Below 100%: ${short.length} of ${count} files.`, breakdown("File", rows)].join("\n\n");
}

function breakdown(title: string, rows: readonly [string, Measures][]): string {
  const lines = rows.map(([name, measures]) => {
    const percents = METRICS.map((metric) => `${measures[metric].percent}%`);
    return `| \`${name}\` | ${percents.join(" | ")} |`;
  });
  return [...BREAKDOWN_HEADER(title), ...lines].join("\n");
}
