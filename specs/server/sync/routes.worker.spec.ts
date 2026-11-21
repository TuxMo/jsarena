import { DraftSchema } from "@src/core/storage/draft";
import { DraftKey } from "@src/core/versions/draft-key";
import { ProgressSchema } from "@src/core/versions/progress-entry";
import { ProgressKey } from "@src/core/versions/progress-key";
import { beforeAll, describe, expect, it } from "vitest";
import {
  anonymous,
  asUser,
  createAccount,
  databaseWith,
  HASH,
  logLines,
  prepareDatabase,
  rowCount,
  syncApi,
  versionBody,
} from "./sync-app";

const send = syncApi();
const DRAFT = { schemaVersion: DraftSchema.CURRENT.version(), versionIds: [], forkSource: null };
const PROGRESS = {
  schemaVersion: ProgressSchema.CURRENT.version(),
  payload: {},
  savedAt: 1,
  contentHash: HASH,
};
const DRAFT_PATH = `/api/drafts/${DraftKey.battle("d").value()}`;
const PROGRESS_PATH = `/api/progress/${ProgressKey.of({ id: "l", version: 1 }).value()}`;

const writes: [string, string, unknown][] = [
  ["PUT", "/api/versions/v1", versionBody()],
  ["PUT", DRAFT_PATH, DRAFT],
  ["PUT", PROGRESS_PATH, PROGRESS],
];
const reads = ["/api/versions/v1", "/api/sync/drafts", "/api/sync/progress"];

beforeAll(prepareDatabase);

describe("sync routes", () => {
  it.each(reads)("requires a session for GET %s", async (path) => {
    const response = await send(path, anonymous());
    expect(response.status).toBe(401);
    expect(await response.json()).toEqual({ error: { code: "auth.required" } });
  });

  it.each(writes)("requires a session for %s %s", async (method, path, body) => {
    const response = await send(path, anonymous(method, body));
    expect(response.status).toBe(401);
  });

  it.each(writes)("refuses %s %s from another origin", async (method, path, body) => {
    const user = await createAccount();
    const init = asUser(user, method, body);
    const headers = { ...(init.headers as Record<string, string>), Origin: "https://evil.test" };
    const response = await send(path, { ...init, headers });
    expect(response.status).toBe(403);
    expect(await response.json()).toEqual({ error: { code: "origin.refused" } });
  });

  it("refuses a draft or progress body over the 4 KiB ceiling", async () => {
    const user = await createAccount();
    const big = { ...PROGRESS, payload: { text: "a".repeat(5_000) } };
    expect((await send(PROGRESS_PATH, asUser(user, "PUT", big))).status).toBe(413);
  });
});

describe("D1 failures", () => {
  const failing = (message: string) =>
    syncApi(
      databaseWith({
        async batch() {
          throw new Error(message);
        },
        prepare() {
          throw new Error(message);
        },
      } as Partial<D1Database>),
    );

  it.each(writes)(
    "answers %s %s with a generic code and no database detail",
    async (method, path, body) => {
      const user = await createAccount();
      logLines.length = 0;
      const response = await failing("D1_ERROR: SQLITE secret table detail")(
        path,
        asUser(user, method, body),
      );
      expect(response.status).toBe(500);
      expect(await response.json()).toEqual({ error: { code: "db.failed" } });
      expect(logLines.join("\n")).toContain("db.failed");
    },
  );

  it.each(reads)("answers GET %s with a generic code", async (path) => {
    const user = await createAccount();
    const response = await failing("D1_ERROR: SQLITE secret")(path, asUser(user));
    expect(response.status).toBe(500);
    expect(await response.json()).toEqual({ error: { code: "db.failed" } });
  });

  it("leaves previously stored records unchanged when a batch fails", async () => {
    const user = await createAccount();
    await send("/api/versions/v1", asUser(user, "PUT", versionBody()));
    const rejecting = syncApi(
      databaseWith({
        async batch() {
          throw new Error("D1_ERROR: boom");
        },
      } as Partial<D1Database>),
    );
    const draftPath = `/api/drafts/${DraftKey.battle("d2").value()}`;
    const body = { ...DRAFT, versionIds: ["v1"] };
    expect((await rejecting(draftPath, asUser(user, "PUT", body))).status).toBe(500);
    expect(await rowCount("draft", user)).toBe(0);
    expect(await rowCount("draft_version", user)).toBe(0);
    expect(await rowCount("strategy_version", user)).toBe(1);
  });
});
