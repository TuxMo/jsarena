import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";

export const GROUPS = { landing: "landing", lazy: "lazy", runtime: "runtime" } as const;

export type Group = (typeof GROUPS)[keyof typeof GROUPS];

export type SizedFile = {
  readonly name: string;
  readonly group: Group;
  readonly raw: number;
  readonly gzip: number;
};

const ASSET_REFERENCE = /(?:src|href)="\/assets\/([^"]+)"/g;

const CONTENT_HASH = /-[\w-]{8}(\.[a-z]+)$/;

const WEBASSEMBLY = ".wasm";

const GZIP_LEVEL = 9;

export function measureBuild(directory: string): SizedFile[] {
  const landing = landingFiles(readIndex(directory));
  const names = readdirSync(join(directory, "assets"));
  return names.map((file) => sized(directory, file, groupOf(file, landing))).sort(byName);
}

export function landingGzip(files: readonly SizedFile[]): number {
  return files
    .filter(({ group }) => group === GROUPS.landing)
    .reduce((total, { gzip }) => total + gzip, 0);
}

function readIndex(directory: string): string {
  const index = join(directory, "index.html");
  if (!existsSync(index)) {
    throw new Error(`Run pnpm build first: ${index} is missing`);
  }
  return readFileSync(index, "utf8");
}

function landingFiles(html: string): ReadonlySet<string> {
  return new Set([...html.matchAll(ASSET_REFERENCE)].map(([, file]) => file as string));
}

function groupOf(file: string, landing: ReadonlySet<string>): Group {
  if (file.endsWith(WEBASSEMBLY)) {
    return GROUPS.runtime;
  }
  return landing.has(file) ? GROUPS.landing : GROUPS.lazy;
}

function sized(directory: string, file: string, group: Group): SizedFile {
  const content = readFileSync(join(directory, "assets", file));
  const gzip = gzipSync(content, { level: GZIP_LEVEL }).length;
  return { name: file.replace(CONTENT_HASH, "$1"), group, raw: content.length, gzip };
}

function byName(first: SizedFile, second: SizedFile): number {
  return first.name.localeCompare(second.name);
}
