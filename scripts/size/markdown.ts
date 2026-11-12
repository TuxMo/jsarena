import type { BudgetCheck } from "./budget.ts";
import { GROUPS, type Group, landingGzip, type SizedFile } from "./measure.ts";

const BYTES_PER_KIBIBYTE = 1024;

const NOT_AVAILABLE = "—";

const GROUP_NAMES: Readonly<Record<Group, string>> = {
  [GROUPS.landing]: "Landing page",
  [GROUPS.lazy]: "Loaded on demand",
  [GROUPS.runtime]: "Sandbox runtime",
};

const TABLE_HEADER = [
  "| File | Group | Raw | Gzip | Change |",
  "| --- | --- | ---: | ---: | ---: |",
];

export function sizeMarkdown(
  build: readonly SizedFile[],
  base: readonly SizedFile[] | undefined,
  budget: BudgetCheck,
): string {
  const parts = [
    "## Bundle size",
    budgetSentence(budget),
    ...(base === undefined ? [] : [landingChange(build, base)]),
    table(build, base),
  ];
  return `${parts.join("\n\n")}\n`;
}

function kibibytes(bytes: number): string {
  return `${(bytes / BYTES_PER_KIBIBYTE).toFixed(1)} KiB`;
}

function budgetSentence({ used, limit, within, percent }: BudgetCheck): string {
  const verdict = within ? "Within budget." : `Over budget by ${kibibytes(used - limit)}.`;
  return `The landing page is ${kibibytes(used)} gzipped, ${percent}% of its ${kibibytes(limit)} budget. ${verdict}`;
}

function landingChange(build: readonly SizedFile[], base: readonly SizedFile[]): string {
  const change = signed(landingGzip(build) - landingGzip(base));
  const phrase = change === undefined ? "no change" : `${change} gzipped`;
  return `Landing page change: ${phrase} compared with the base.`;
}

function signed(difference: number): string | undefined {
  if (difference === 0) {
    return undefined;
  }
  return `${difference > 0 ? "+" : "-"}${kibibytes(Math.abs(difference))}`;
}

function table(build: readonly SizedFile[], base: readonly SizedFile[] | undefined): string {
  const rows = build.map((file) => row(file, base && changeOf(file, base)));
  const gone = (base ?? []).filter((file) => !find(build, file)).map(removedRow);
  return [...TABLE_HEADER, ...rows, ...gone].join("\n");
}

function row(file: SizedFile, change: string | undefined): string {
  const { name, group, raw, gzip } = file;
  const cells = [`\`${name}\``, GROUP_NAMES[group], kibibytes(raw), kibibytes(gzip)];
  return `| ${[...cells, change ?? NOT_AVAILABLE].join(" | ")} |`;
}

function removedRow({ name, group }: SizedFile): string {
  const cells = [`\`${name}\``, GROUP_NAMES[group], NOT_AVAILABLE, NOT_AVAILABLE, "removed"];
  return `| ${cells.join(" | ")} |`;
}

function changeOf(file: SizedFile, base: readonly SizedFile[]): string {
  const before = find(base, file);
  return before === undefined ? "new" : (signed(file.gzip - before.gzip) ?? "no change");
}

function find(files: readonly SizedFile[], target: SizedFile): SizedFile | undefined {
  return files.find(({ name, group }) => name === target.name && group === target.group);
}
