import { beforeAll, describe, expect, it } from "vitest";
import { addPlayer, addUser, clientFor, count, prepareDatabase } from "./accounts-fixture";

beforeAll(async () => {
  await prepareDatabase();
  await addUser("me-new");
  await addUser("me-handled");
  await addUser("me-banned");
  await addPlayer("me-handled", "ada");
  await addPlayer("me-banned", null, "banned");
});

describe("GET /api/me", () => {
  it("reports no handle and an active account before any handle is claimed", async () => {
    const response = await clientFor("me-new").get("/api/me");
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ handle: null, status: "active" });
  });

  it("reports the claimed handle", async () => {
    const response = await clientFor("me-handled").get("/api/me");
    expect(await response.json()).toEqual({ handle: "ada", status: "active" });
  });

  it("reports a banned account", async () => {
    const response = await clientFor("me-banned").get("/api/me");
    expect(await response.json()).toEqual({ handle: null, status: "banned" });
  });

  it("answers 401 auth.required without a session", async () => {
    const response = await clientFor(undefined).get("/api/me");
    expect(response.status).toBe(401);
    expect(await response.json()).toEqual({ error: { code: "auth.required" } });
  });

  it("creates no player row for a read", async () => {
    await clientFor("me-new").get("/api/me");
    expect(await count("player", "userId = ?", "me-new")).toBe(0);
  });
});
