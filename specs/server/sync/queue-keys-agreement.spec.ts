import { AccountId } from "@src/core/identity/account-id";
import { IdentityRejected } from "@src/core/identity/identity-rejected";
import { IdentifierShape } from "@src/core/shape/text";
import { DraftKeyShape } from "@src/core/versions/draft-key";
import { ProgressKeyShape } from "@src/core/versions/progress-key";
import { SyncKeyShape } from "@src/core/versions/sync-key";
import { describe, expect, it } from "vitest";

const SAMPLES = [
  "learn:variables:javascript",
  "learn:a.b_c-d:js",
  "battle:one",
  `battle:${"x".repeat(64)}`,
  `battle:${"x".repeat(65)}`,
  "battle:",
  "battle:bad key",
  "learn:one",
  "learn:one:JavaScript",
  "progress:lesson-1@2",
  "progress:lesson-1@1234567890",
  "progress:lesson-1@",
  "progress:lesson-1",
  "settings",
  "profile",
  "",
];

function throwsRejection(attempt: () => unknown): boolean {
  try {
    attempt();
    return false;
  } catch (error) {
    return error instanceof IdentityRejected;
  }
}
describe("SyncKeyShape", () => {
  it.each(SAMPLES)("agrees with the server about %j", (sample) => {
    const server = new DraftKeyShape().accepts(sample) || new ProgressKeyShape().accepts(sample);
    expect(new SyncKeyShape().accepts(sample)).toBe(server);
  });
});

describe("AccountId.parse", () => {
  it.each(["a", "abc.DEF_123-x", "x".repeat(64), "x".repeat(65), "", "no spaces", "colon:no"])(
    "agrees with the server about %j",
    (sample) => {
      const accepted = () => AccountId.parse(sample);
      const server = new IdentifierShape().parse(sample).isAccepted();
      expect(server).toBe(!throwsRejection(accepted));
    },
  );
});
