import { env } from "cloudflare:test";
import { Query } from "@src/server/db/query";
import { SqlGateway } from "@src/server/db/sql-gateway";
import { DatabaseFailed } from "@src/server/problems/database-failed";
import { beforeAll, describe, expect, it } from "vitest";
import { createAccount, databaseWith, prepareDatabase } from "../sync/sync-app";

const NOTHING = Query.of("SELECT 1 WHERE 0");

beforeAll(prepareDatabase);

describe("SqlGateway", () => {
  it("returns rows, a single row, and the changes of a write", async () => {
    const database = new SqlGateway(env.DB);
    expect(await database.all(Query.of("SELECT ? AS value", 7))).toEqual([{ value: 7 }]);
    expect(await database.first(Query.of("SELECT ? AS value", 8))).toEqual({ value: 8 });
    expect((await database.run(NOTHING)).isOne()).toBe(false);
  });

  it("returns undefined for a missing row instead of null", async () => {
    expect(await new SqlGateway(env.DB).first(NOTHING)).toBeUndefined();
  });

  it("returns one result per query in a batch", async () => {
    const user = await createAccount();
    const stamp = Query.of('UPDATE "user" SET updatedAt = ? WHERE id = ?', 5, user);
    const results = await new SqlGateway(env.DB).batch([stamp, NOTHING]);
    expect(results.first().isOne()).toBe(true);
    expect(results.last().isOne()).toBe(false);
  });

  it.each(["all", "first", "run", "batch"] as const)(
    "turns a D1 error in %s into a DatabaseFailed that keeps the cause but not the detail",
    async (method) => {
      const broken = databaseWith({
        prepare() {
          throw new Error("D1_ERROR: secret");
        },
      } as Partial<D1Database>);
      const target = new SqlGateway(broken);
      const call = () => (method === "batch" ? target.batch([NOTHING]) : target[method](NOTHING));
      const failure = await call().catch((error: unknown) => error);
      expect(failure).toBeInstanceOf(DatabaseFailed);
      expect((failure as DatabaseFailed).message).toBe("db.failed");
      expect(((failure as DatabaseFailed).cause as Error).message).toContain("secret");
    },
  );
});
