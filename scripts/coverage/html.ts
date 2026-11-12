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

const ESCAPES: Readonly<Record<string, string>> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

const STYLE = `
:root { color-scheme: light dark; --ink: #1b1726; --page: #fbf7ec; --line: #cfc7b4; --accent: #5b3fb5; }
@media (prefers-color-scheme: dark) { :root { --ink: #f4f1ff; --page: #120e1c; --line: #3b3156; --accent: #b9a7ff; } }
body { margin: 0; padding: 2rem 1rem; background: var(--page); color: var(--ink); font: 1rem/1.5 system-ui, sans-serif; }
main { max-width: 60rem; margin: 0 auto; }
table { width: 100%; border-collapse: collapse; margin: 0.5rem 0 2rem; }
caption { text-align: left; font-weight: 700; padding: 0.5rem 0; }
th, td { border-bottom: 1px solid var(--line); padding: 0.4rem 0.6rem; text-align: right; }
th[scope="row"], thead th:first-child { text-align: left; }
meter { width: 8rem; accent-color: var(--accent); }
code { font-family: ui-monospace, Menlo, monospace; font-size: 0.9em; }
`;

export function coverageHtml(coverage: Coverage, label: string): string {
  const title = `JS Arena coverage · ${escaped(label)}`;
  const body = [heading(label), totalsTable(coverage.totals), verdict(coverage), tables(coverage)];
  return `<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>${title}</title>\n<style>${STYLE}</style>\n</head>\n<body>\n<main>\n${body.join("\n")}\n</main>\n</body>\n</html>\n`;
}

function escaped(text: string): string {
  return text.replace(/[&<>"']/g, (character) => ESCAPES[character] as string);
}

function heading(label: string): string {
  return `<h1>JS Arena coverage</h1>\n<p>Commit <code>${escaped(label)}</code></p>`;
}

function totalsTable(totals: Measures): string {
  const rows = METRICS.map((metric) => {
    const { covered, total, percent } = totals[metric];
    const meter = `<meter min="0" max="100" value="${percent}">${percent}%</meter>`;
    const cells = `<td>${covered} of ${total}</td><td>${percent}%</td><td>${meter}</td>`;
    return `<tr><th scope="row">${LABELS[metric]}</th>${cells}</tr>`;
  });
  const head = "<tr><th>Metric</th><th>Covered</th><th>Percent</th><th>Meter</th></tr>";
  return table("The whole project", head, rows);
}

function verdict({ files }: Coverage): string {
  const short = incomplete(files);
  const text =
    short.length === 0
      ? "Every file is fully covered."
      : `${short.length} of ${files.length} files fall short of 100%.`;
  return `<p><strong>${text}</strong></p>`;
}

function tables({ files }: Coverage): string {
  const folders = groupByFolder(files).map(({ folder, measures }) => row(folder, measures));
  const entries = files.map(({ path, measures }: FileCoverage) => row(path, measures));
  return [
    table("By folder", breakdownHead("Folder"), folders),
    table("By file", breakdownHead("File"), entries),
  ].join("\n");
}

function breakdownHead(title: string): string {
  const cells = METRICS.map((metric) => `<th>${LABELS[metric]}</th>`).join("");
  return `<tr><th>${title}</th>${cells}</tr>`;
}

function row(name: string, measures: Measures): string {
  const cells = METRICS.map((metric) => `<td>${measures[metric].percent}%</td>`).join("");
  return `<tr><th scope="row"><code>${escaped(name)}</code></th>${cells}</tr>`;
}

function table(caption: string, head: string, rows: readonly string[]): string {
  return `<table>\n<caption>${caption}</caption>\n<thead>${head}</thead>\n<tbody>\n${rows.join("\n")}\n</tbody>\n</table>`;
}
