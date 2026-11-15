import type { D1Migration } from "cloudflare:test";

const BREAKPOINT = "--> statement-breakpoint";
const FILE_PREFIX = "../../../migrations/";

const sources = import.meta.glob<string>("../../../migrations/*.sql", {
  query: "?raw",
  import: "default",
  eager: true,
});

const toMigration = ([path, sql]: [string, string]): D1Migration => ({
  name: path.slice(FILE_PREFIX.length),
  queries: sql
    .split(BREAKPOINT)
    .map((query) => query.trim())
    .filter(Boolean),
});

export const repositoryMigrations = (): D1Migration[] =>
  Object.entries(sources)
    .map(toMigration)
    .sort((left, right) => left.name.localeCompare(right.name));
