import { env } from "cloudflare:test";
import { AccountId } from "@src/core/identity/account-id";
import { RateLimited } from "@src/core/limits/rate-limited";
import { SystemIdSource } from "@src/server/platform/id-source";
import { RateEvents } from "@src/server/rate/events";
import { RatePolicy } from "@src/server/rate/policy";
import { drizzle } from "drizzle-orm/d1";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import {
  clearAll,
  count,
  prepareDatabase,
  recordPublishEvents,
  seedPlayer,
} from "../gallery/support";

const ADA = AccountId.parse("ada");
const events = () => new RateEvents(drizzle(env.DB), new SystemIdSource());

beforeAll(prepareDatabase);

beforeEach(async () => {
  await clearAll();
  await seedPlayer("ada");
});

describe("RateEvents", () => {
  it("records an event for each admitted attempt", async () => {
    await events().admit(ADA, RatePolicy.PUBLISH, Date.now());
    expect(await count("rate_event", "userId = 'ada' AND bucket = 'publish'")).toBe(1);
  });

  it("refuses an attempt over the limit and records nothing", async () => {
    const now = Date.now();
    await recordPublishEvents(
      "ada",
      Array.from({ length: 10 }, (_unused, index) => now - index),
    );
    await expect(events().admit(ADA, RatePolicy.PUBLISH, now)).rejects.toBeInstanceOf(RateLimited);
    expect(await count("rate_event", "userId = 'ada'")).toBe(10);
  });
});
