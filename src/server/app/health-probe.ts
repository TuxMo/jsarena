import type { Environment } from "../entry/environment";
export class HealthProbe {
  private static readonly COLUMN = "database";
  private static readonly QUERY = `SELECT 1 AS ${HealthProbe.COLUMN}`;
  constructor(private readonly environment: Environment) {}
  async check(): Promise<{ status: "ok"; database: number }> {
    const { DB } = this.environment;
    const database = await DB.prepare(HealthProbe.QUERY).first<number>(HealthProbe.COLUMN);
    return { status: "ok", database: database as number };
  }
}
