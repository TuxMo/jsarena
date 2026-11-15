import { env } from "cloudflare:test";
import { ExecutionLimits } from "@src/core/sandbox/limits";
import { beforeAll, describe, expect, it } from "vitest";
import {
  asUser,
  createAccount,
  interferingDatabase,
  prepareDatabase,
  rowCount,
  syncApi,
  uploadVersion,
  versionBody,
} from "../sync-app";

const send = syncApi();

beforeAll(prepareDatabase);

async function storedSource(user: string, id: string) {
  const statement = `SELECT source FROM strategy_version WHERE userId = ? AND id = ?`;
  return env.DB.prepare(statement).bind(user, id).first<string>("source");
}

describe("PUT /api/versions/:id", () => {
  it("creates a version and returns it from GET", async () => {
    const user = await createAccount();
    const created = await uploadVersion(send, user, "v1");
    expect(created.status).toBe(200);
    expect(await created.json()).toEqual({ id: "v1", status: "created" });
    const fetched = await send("/api/versions/v1", asUser(user));
    expect(await fetched.json()).toEqual({ id: "v1", ...versionBody() });
  });

  it("reports success and leaves the row unchanged for identical content", async () => {
    const user = await createAccount();
    await uploadVersion(send, user, "v1");
    const again = await uploadVersion(send, user, "v1");
    expect(again.status).toBe(200);
    expect(await again.json()).toEqual({ id: "v1", status: "unchanged" });
    expect(await rowCount("strategy_version", user)).toBe(1);
  });

  it("rejects an identifier reused with a different saved time and keeps the row", async () => {
    const user = await createAccount();
    await uploadVersion(send, user, "v1");
    const clash = await uploadVersion(send, user, "v1", { savedAt: 2_000 });
    expect(clash.status).toBe(409);
    expect(await clash.json()).toEqual({ error: { code: "version.conflict" } });
  });

  it("rejects an identifier reused with different source even when the hash matches", async () => {
    const user = await createAccount();
    await uploadVersion(send, user, "v1");
    const clash = await uploadVersion(send, user, "v1", { source: "return 2;" });
    expect(clash.status).toBe(409);
    expect(await storedSource(user, "v1")).toBe(versionBody().source);
  });

  it("rejects an identifier reused with different metadata", async () => {
    const user = await createAccount();
    await uploadVersion(send, user, "v1");
    const clash = await uploadVersion(send, user, "v1", { metadata: { note: "changed" } });
    expect(clash.status).toBe(409);
  });

  it("rejects an unknown key as shape.invalid and stores nothing", async () => {
    const user = await createAccount();
    const response = await uploadVersion(send, user, "v1", { extra: true });
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: { code: "shape.invalid" } });
    expect(await rowCount("strategy_version", user)).toBe(0);
  });

  it("rejects a source over 32 KiB as payload.too-large and stores nothing", async () => {
    const user = await createAccount();
    const source = "a".repeat(ExecutionLimits.DEFAULT.values().sourceBytes + 1);
    const response = await uploadVersion(send, user, "v1", { source });
    expect(response.status).toBe(413);
    expect(await response.json()).toEqual({ error: { code: "payload.too-large" } });
    expect(await rowCount("strategy_version", user)).toBe(0);
  });

  it("stores a source of exactly 32 KiB", async () => {
    const user = await createAccount();
    const source = "a".repeat(ExecutionLimits.DEFAULT.values().sourceBytes);
    const response = await uploadVersion(send, user, "v1", { source });
    expect(response.status).toBe(200);
    expect(await storedSource(user, "v1")).toBe(source);
  });

  it("refuses a request body over the 40 KiB ceiling before parsing it", async () => {
    const user = await createAccount();
    const source = "a".repeat(41 * 1024);
    const response = await uploadVersion(send, user, "v1", { source });
    expect(response.status).toBe(413);
    expect(await rowCount("strategy_version", user)).toBe(0);
  });

  it("rejects an unsafe identifier in the path", async () => {
    const user = await createAccount();
    const response = await send("/api/versions/bad%20id", asUser(user, "PUT", versionBody()));
    expect(response.status).toBe(400);
  });

  it("lets two concurrent identical uploads both succeed with one row", async () => {
    const user = await createAccount();
    const both = await Promise.all([
      uploadVersion(send, user, "v1"),
      uploadVersion(send, user, "v1"),
    ]);
    expect(both.map((response) => response.status)).toEqual([200, 200]);
    expect(await rowCount("strategy_version", user)).toBe(1);
  });
});

describe("PUT /api/versions/:id racing a competing writer", () => {
  it("settles as unchanged when the competing writer stored identical content first", async () => {
    const user = await createAccount();
    const competing = interferingDatabase(
      "INSERT OR IGNORE INTO strategy_version",
      async () => {
        await uploadVersion(send, user, "v1");
      },
      1,
    );
    const response = await uploadVersion(syncApi(competing), user, "v1");
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ id: "v1", status: "unchanged" });
    expect(await rowCount("strategy_version", user)).toBe(1);
  });
});

describe("GET /api/versions/:id", () => {
  it("answers 404 for an identifier that does not exist", async () => {
    const user = await createAccount();
    const response = await send("/api/versions/missing", asUser(user));
    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({ error: { code: "not-found" } });
  });

  it("never returns a version that belongs to a different account", async () => {
    const owner = await createAccount();
    const stranger = await createAccount();
    await uploadVersion(send, owner, "v1");
    const response = await send("/api/versions/v1", asUser(stranger));
    expect(response.status).toBe(404);
  });

  it("keeps the same identifier independent per account", async () => {
    const first = await createAccount();
    const second = await createAccount();
    await uploadVersion(send, first, "v1", { source: "return 1;" });
    const other = await uploadVersion(send, second, "v1", {
      source: "return 2;",
      contentHash: "b".repeat(64),
    });
    expect(other.status).toBe(200);
    expect(await storedSource(first, "v1")).toBe("return 1;");
    expect(await storedSource(second, "v1")).toBe("return 2;");
  });
});
