import { AccountId } from "@src/core/identity/account-id";
import type { Handles } from "@src/server/gallery/publishing/handles";
import { PublishAdmission } from "@src/server/gallery/publishing/publish-admission";
import type { RateEvents } from "@src/server/rate/events";
import { describe, expect, it } from "vitest";

const HOUR = 3_600_000;
const NOW = 10 * HOUR;
describe("PublishAdmission", () => {
  it("lets a failure that is not a rate limit pass through unchanged", async () => {
    const failure = new Error("database unavailable");
    const handles = { isSet: async () => true } as unknown as Handles;
    const rates = { admit: async () => Promise.reject(failure) } as unknown as RateEvents;
    const content = { visibility: "public", displayName: "Spec Bot", description: "" };
    const admission = new PublishAdmission(handles, rates);
    await expect(admission.admit(AccountId.parse("ada"), content, NOW)).rejects.toBe(failure);
  });
});
