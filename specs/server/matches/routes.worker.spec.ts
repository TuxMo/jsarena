import { env } from "cloudflare:test";
import { AccountId } from "@src/core/identity/account-id";
import { BodyLimit } from "@src/core/limits/body-limit";
import { Access } from "@src/server/app/access/access";
import type { Guard } from "@src/server/app/access/policy";
import { ApplicationAssembly } from "@src/server/app/assembly";
import { Endpoints } from "@src/server/app/endpoints";
import { FailureReporter } from "@src/server/app/failure-reporter";
import { ServerLogger } from "@src/server/logging/logger";
import { ChallengeRoutes } from "@src/server/matches/challenge-routes";
import { ResultRoutes } from "@src/server/matches/result-routes";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import {
  clearData,
  countOf,
  prepareDatabase,
  ratingOf,
  seedBot,
  seedChallengeEvents,
  seedUser,
  wireReplay,
} from "./fixtures";

const ORIGIN = "https://jsarena.test";
const USER_HEADER = "x-spec-user";
const noOne: Guard = { principalOf: async () => undefined };
const session: Guard = {
  principalOf: async (request) => {
    const subject = request.headers.get(USER_HEADER);
    return subject === null ? undefined : AccountId.parse(subject);
  },
};
const matchRoutes = (guard: Guard) => {
  const access = new Access(guard, noOne);
  return [...new ChallengeRoutes(access).routes(), ...new ResultRoutes(access).routes()];
};
const logger = ServerLogger.writingTo(() => undefined).logger();
const app = new ApplicationAssembly(
  new Endpoints(matchRoutes(session)),
  FailureReporter.standard(logger),
).build();

function call(method: string, path: string, user: string | undefined, body?: unknown) {
  const headers: Record<string, string> = { Origin: ORIGIN, "Content-Type": "application/json" };
  if (user !== undefined) {
    headers[USER_HEADER] = user;
  }
  const payload = body === undefined ? {} : { body: JSON.stringify(body) };
  return app.fetch(new Request(`${ORIGIN}${path}`, { method, headers, ...payload }), env);
}

const challengeBody = { ownItemId: "mine", opponentItemId: "theirs" };
const openChallenge = async () =>
  (await call("POST", "/api/challenges", "me", challengeBody)).json() as Promise<{
    challengeId: string;
    seed: number;
  }>;
const replayBody = (seed: number) => ({
  replay: wireReplay(seed),
  challenger: { itemId: "mine", revision: 2 },
  opponent: { itemId: "theirs", revision: 3 },
});

beforeAll(prepareDatabase);

beforeEach(async () => {
  await clearData();
  await seedUser("me", "ada");
  await seedUser("them", "bob");
  await seedBot("mine", "me", { current: 2 });
  await seedBot("theirs", "them", { current: 3 });
});

describe("POST /api/challenges", () => {
  it("opens a challenge and returns the seed with the opponent source", async () => {
    const response = await call("POST", "/api/challenges", "me", challengeBody);
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({
      challenger: { itemId: "mine", revision: 2 },
      opponent: { itemId: "theirs", revision: 3, language: "javascript" },
      seed: expect.any(Number),
    });
  });

  it("does not return the challenger source", async () => {
    const response = await call("POST", "/api/challenges", "me", challengeBody);
    const body = (await response.json()) as { challenger: object };
    expect(Object.keys(body.challenger)).toEqual(["itemId", "revision"]);
  });

  it("requires a session", async () => {
    const response = await call("POST", "/api/challenges", undefined, challengeBody);
    expect([response.status, await response.json()]).toEqual([
      401,
      { error: { code: "auth.required" } },
    ]);
  });

  it("rejects an unknown body key before any work happens", async () => {
    const response = await call("POST", "/api/challenges", "me", { ...challengeBody, extra: 1 });
    expect([response.status, await countOf("challenge")]).toEqual([400, 0]);
  });

  it("names a draft or local bot as not-found", async () => {
    const body = { ownItemId: "mine", opponentItemId: "draft:learn:1" };
    const response = await call("POST", "/api/challenges", "me", body);
    expect([response.status, await response.json()]).toEqual([
      404,
      { error: { code: "not-found" } },
    ]);
  });

  it("answers a self challenge with its own code", async () => {
    await seedBot("also-mine", "me");
    const body = { ownItemId: "mine", opponentItemId: "also-mine" };
    const response = await call("POST", "/api/challenges", "me", body);
    expect([response.status, await response.json()]).toEqual([
      403,
      { error: { code: "self-challenge" } },
    ]);
  });

  it("answers the rate limit with the seconds until the next challenge", async () => {
    await seedChallengeEvents(
      "me",
      Array.from({ length: 10 }, () => Date.now()),
    );
    const response = await call("POST", "/api/challenges", "me", challengeBody);
    const { error } = (await response.json()) as {
      error: { code: string; retryAfterSeconds: number };
    };
    expect([response.status, error.code, error.retryAfterSeconds > 0]).toEqual([
      429,
      "rate.limited",
      true,
    ]);
  });
});

describe("POST /api/challenges/:id/replay", () => {
  it("records the submitted result and updates both pinned ratings", async () => {
    const { challengeId, seed } = await openChallenge();
    const response = await call(
      "POST",
      `/api/challenges/${challengeId}/replay`,
      "me",
      replayBody(seed),
    );
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ verification: "submitted", challengerDelta: 16 });
    expect([await ratingOf("mine", 2), await ratingOf("theirs", 3)]).toEqual([1216, 1184]);
  });

  it("rejects a replay with a bad shape and keeps the challenge open", async () => {
    const { challengeId, seed } = await openChallenge();
    const body = { ...replayBody(seed), replay: { seed } };
    const response = await call("POST", `/api/challenges/${challengeId}/replay`, "me", body);
    expect([response.status, await response.json()]).toEqual([
      400,
      { error: { code: "replay.invalid" } },
    ]);
  });

  it("rejects a body that is over one mebibyte before parsing it", async () => {
    const { challengeId } = await openChallenge();
    const padding = "x".repeat(BodyLimit.REPLAY_UPLOAD.size().bytes());
    const response = await call("POST", `/api/challenges/${challengeId}/replay`, "me", { padding });
    expect(response.status).toBe(413);
  });

  it("refuses a replay from an account the seed was not issued to", async () => {
    const { challengeId, seed } = await openChallenge();
    const response = await call(
      "POST",
      `/api/challenges/${challengeId}/replay`,
      "them",
      replayBody(seed),
    );
    expect([response.status, await countOf("ranked_match")]).toEqual([403, 0]);
  });
});

describe("GET /api/matches/:id", () => {
  it("returns the result to the challenger and hides it from others", async () => {
    const { challengeId, seed } = await openChallenge();
    const recorded = await call(
      "POST",
      `/api/challenges/${challengeId}/replay`,
      "me",
      replayBody(seed),
    );
    const { matchId } = (await recorded.json()) as { matchId: string };
    const own = await call("GET", `/api/matches/${matchId}`, "me");
    const other = await call("GET", `/api/matches/${matchId}`, "them");
    expect([own.status, other.status, (await own.json()) as object]).toEqual([
      200,
      404,
      expect.objectContaining({ matchId, verification: "submitted", winner: "challenger" }),
    ]);
  });
});

describe("route definitions", () => {
  it.each([
    ["POST", "/api/challenges", challengeBody],
    ["POST", "/api/challenges/c1/replay", {}],
    ["GET", "/api/matches/m1", undefined],
  ])("refuses %s %s without a session as 401 auth.required", async (method, path, body) => {
    const response = await call(method as string, path as string, undefined, body);
    expect([response.status, await response.json()]).toEqual([
      401,
      { error: { code: "auth.required" } },
    ]);
  });
  it.each([
    ["/api/challenges", BodyLimit.SMALL.size().bytes()],
    ["/api/challenges/c1/replay", BodyLimit.REPLAY_UPLOAD.size().bytes()],
  ])("refuses a body over the ceiling of POST %s as 413 payload.too-large", async (path, bytes) => {
    const response = await call("POST", path as string, "me", {
      padding: "x".repeat(bytes as number),
    });
    expect([response.status, await response.json()]).toEqual([
      413,
      { error: { code: "payload.too-large" } },
    ]);
  });
});
