import { repositoryMigrations } from "../db/migrations";
export async function applyAuthTables(database: D1Database): Promise<void> {
  const queries = repositoryMigrations().flatMap((migration) => migration.queries);
  await database.batch(queries.map((query) => database.prepare(query)));
}
