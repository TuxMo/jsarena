import { beforeAll, describe, expect, it } from "vitest";
import {
  addPlayer,
  addUser,
  clientFor,
  count,
  handleOf,
  prepareDatabase,
  run,
} from "./accounts-fixture";

const HANDLE_PATH = "/api/me/handle";
const HOUR = 3_600_000;
const claim = (userId: string, handle: unknown) => clientFor(userId).put(HANDLE_PATH, { handle });
const errorCode = async (response: Response) =>
  ((await response.json()) as { error: { code: string } }).error.code;

beforeAll(prepareDatabase);

describe("claiming a handle", () => {
  it("saves the handle for an account with no player row yet", async () => {
    await addUser("claim-new");
    const response = await claim("claim-new", "ada_1");
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ handle: "ada_1" });
    expect(await handleOf("claim-new")).toBe("ada_1");
  });

  it("saves the handle for an account that has a player row without one", async () => {
    await addUser("claim-row");
    await addPlayer("claim-row", null);
    expect((await claim("claim-row", "grace")).status).toBe(200);
    expect(await handleOf("claim-row")).toBe("grace");
  });

  it("stores the handle lowercased so letter case never makes a second handle", async () => {
    await addUser("case-first");
    await addUser("case-second");
    expect(await (await claim("case-first", "MiXeD")).json()).toEqual({ handle: "mixed" });
    const response = await claim("case-second", "mixed");
    expect(await errorCode(response)).toBe("handle.taken");
  });

  it("changes the handle and frees the old one for others", async () => {
    await addUser("swap-one");
    await addUser("swap-two");
    await claim("swap-one", "first_name");
    await claim("swap-one", "second_name");
    expect(await handleOf("swap-one")).toBe("second_name");
    expect((await claim("swap-two", "first_name")).status).toBe(200);
  });

  it("accepts the handle the account already holds", async () => {
    await addUser("same-again");
    await claim("same-again", "keeper");
    expect((await claim("same-again", "keeper")).status).toBe(200);
  });
});

describe("rejected handles", () => {
  it.each([
    ["too short", "ab"],
    ["too long", "a".repeat(21)],
    ["outside the allowed characters", "bad-name"],
    ["empty", ""],
  ])("rejects a handle that is %s with handle.format and keeps the old one", async (_, value) => {
    const userId = `format-${value.length}-${value.slice(0, 3)}`;
    await addUser(userId);
    const original = `keep_${value.length}`;
    await claim(userId, original);
    const response = await claim(userId, value);
    expect(response.status).toBe(422);
    expect(await errorCode(response)).toBe("handle.format");
    expect(await handleOf(userId)).toBe(original);
  });

  it("rejects a listed word with handle.disallowed and keeps the old handle", async () => {
    await addUser("word-user");
    await claim("word-user", "word_keep");
    const response = await claim("word-user", "admin");
    expect(response.status).toBe(422);
    expect(await response.json()).toEqual({ error: { code: "handle.disallowed" } });
    expect(await handleOf("word-user")).toBe("word_keep");
  });

  it("rejects a handle held by another account with handle.taken and changes nothing", async () => {
    await addUser("held-owner");
    await addUser("held-seeker");
    await claim("held-owner", "popular");
    await claim("held-seeker", "mine_now");
    const response = await claim("held-seeker", "popular");
    expect(response.status).toBe(422);
    expect(await errorCode(response)).toBe("handle.taken");
    expect(await handleOf("held-owner")).toBe("popular");
    expect(await handleOf("held-seeker")).toBe("mine_now");
  });

  it("rejects an unknown key or a non-string handle with shape.invalid", async () => {
    await addUser("shape-user");
    const extra = await clientFor("shape-user").put(HANDLE_PATH, { handle: "fine_one", more: 1 });
    const number = await claim("shape-user", 7);
    expect([extra.status, number.status]).toEqual([400, 400]);
  });

  it("answers 401 auth.required without a session", async () => {
    const response = await clientFor(undefined).put(HANDLE_PATH, { handle: "anything" });
    expect(response.status).toBe(401);
    expect(await errorCode(response)).toBe("auth.required");
  });
});

describe("concurrent claims", () => {
  it("saves the handle for exactly one account and rejects the rest as taken", async () => {
    const ids = ["race-1", "race-2", "race-3", "race-4", "race-5"];
    await Promise.all(ids.map(addUser));
    const responses = await Promise.all(ids.map((id) => claim(id, "contested")));
    const codes = await Promise.all(responses.map((r) => (r.ok ? "ok" : errorCode(r))));
    expect(codes.filter((code) => code === "ok")).toHaveLength(1);
    expect(codes.filter((code) => code === "handle.taken")).toHaveLength(4);
    expect(await count("player", "handleKey = ?", "contested")).toBe(1);
  });
});

describe("handle change rate limit", () => {
  it("rejects the sixth request in an hour with rate.limited and keeps the handle", async () => {
    await addUser("limited");
    const names = ["lim_a", "lim_b", "lim_c", "lim_d", "lim_e"];
    for (const name of names) {
      expect((await claim("limited", name)).status).toBe(200);
    }
    const response = await claim("limited", "lim_f");
    const body = (await response.json()) as { error: { code: string; retryAfterSeconds: number } };
    expect(response.status).toBe(429);
    expect(body.error.code).toBe("rate.limited");
    expect(body.error.retryAfterSeconds).toBeGreaterThanOrEqual(1);
    expect(body.error.retryAfterSeconds).toBeLessThanOrEqual(3600);
    expect(await handleOf("limited")).toBe("lim_e");
  });

  it("counts rejected requests too", async () => {
    await addUser("limited-bad");
    for (let attempt = 0; attempt < 5; attempt += 1) {
      await claim("limited-bad", "x");
    }
    expect((await claim("limited-bad", "fine_now")).status).toBe(429);
  });

  it("does not count requests older than the window or from other accounts", async () => {
    await addUser("old-events");
    await addUser("busy-other");
    const old = Date.now() - 2 * HOUR;
    for (let index = 0; index < 5; index += 1) {
      await run(
        `INSERT INTO rate_event (id, userId, bucket, at) VALUES (?, ?, 'handle', ?)`,
        `old-${index}`,
        "old-events",
        old,
      );
    }
    await claim("busy-other", "busy_one");
    expect((await claim("old-events", "fresh_one")).status).toBe(200);
  });
});

describe("storage failure", () => {
  it("answers 500 db.failed and leaves the handle unchanged when D1 rejects the write", async () => {
    await addUser("broken");
    await claim("broken", "before");
    await run(
      `CREATE TRIGGER fail_player_update BEFORE UPDATE ON player BEGIN SELECT RAISE(ABORT, 'boom'); END`,
    );
    const response = await claim("broken", "after_it");
    await run(`DROP TRIGGER fail_player_update`);
    expect(response.status).toBe(500);
    expect(await response.json()).toEqual({ error: { code: "db.failed" } });
    expect(await handleOf("broken")).toBe("before");
  });

  it("answers 500 db.failed when D1 cannot record the request", async () => {
    await addUser("no-event");
    await run(
      `CREATE TRIGGER fail_event BEFORE INSERT ON rate_event BEGIN SELECT RAISE(ABORT, 'boom'); END`,
    );
    const response = await claim("no-event", "never_set");
    await run(`DROP TRIGGER fail_event`);
    expect(await errorCode(response)).toBe("db.failed");
    expect(await handleOf("no-event")).toBeUndefined();
  });
});
