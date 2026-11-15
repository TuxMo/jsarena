import { env } from "cloudflare:workers";
import { AuthBuilder } from "@src/server/auth/builder";
import { SystemIdSource } from "@src/server/platform/id-source";
import { beforeAll, describe, expect, it } from "vitest";
import { applyAuthTables } from "./auth-tables";
import { googleProviderDouble } from "./google-provider-double";
import { send } from "./sign-in-flow";
import { authEnvironment } from "./spec-environment";

const LIMIT = 10;
const TOO_MANY_REQUESTS = 429;
const ADDRESS_HEADER = "cf-connecting-ip";
const auth = new AuthBuilder(authEnvironment, new SystemIdSource()).build(
  googleProviderDouble({ subject: "subject-limit" }),
);
const fromAddress = (address: string) => ({ headers: { [ADDRESS_HEADER]: address } });
const getSession = (address: string) =>
  send(auth, "/api/auth/get-session", { method: "GET", ...fromAddress(address) });
const startSignIn = (address: string) =>
  send(auth, "/api/auth/sign-in/social", {
    method: "POST",
    headers: { [ADDRESS_HEADER]: address, "content-type": "application/json" },
    body: JSON.stringify({ provider: "google", callbackURL: "/" }),
  });
async function statuses(
  request: (address: string) => Promise<Response>,
  address: string,
  times: number,
) {
  const results: number[] = [];
  for (let index = 0; index < times; index += 1) {
    results.push((await request(address)).status);
  }
  return results;
}
beforeAll(async () => {
  await applyAuthTables(env.DB);
});
describe("authentication rate limit", () => {
  it("accepts 10 requests and rejects the 11th from one address in 60 seconds", async () => {
    const results = await statuses(getSession, "198.51.100.1", LIMIT + 1);
    expect(results.slice(0, LIMIT)).toEqual(Array(LIMIT).fill(200));
    expect(results[LIMIT]).toBe(TOO_MANY_REQUESTS);
  });
  it("tells the player to retry later with a positive wait", async () => {
    await statuses(getSession, "198.51.100.2", LIMIT);
    const rejected = await getSession("198.51.100.2");
    expect(Number(rejected.headers.get("x-retry-after"))).toBeGreaterThan(0);
  });
  it("counts each address separately", async () => {
    await statuses(getSession, "198.51.100.3", LIMIT + 1);
    expect((await getSession("198.51.100.4")).status).toBe(200);
  });
  it("allows 10 sign-in starts in 60 seconds, not the library default of 3 in 10", async () => {
    const results = await statuses(startSignIn, "198.51.100.5", LIMIT + 1);
    expect(results.slice(0, LIMIT)).toEqual(Array(LIMIT).fill(200));
    expect(results[LIMIT]).toBe(TOO_MANY_REQUESTS);
  });
});
