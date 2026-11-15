import { SyncKeyShape } from "@src/core/versions/sync-key";
import { describe, expect, it } from "vitest";

describe("SyncKeyShape", () => {
  it.each(["learn:variables:javascript", "battle:one", "progress:lesson-1@2"])(
    "accepts %j",
    (key) => {
      expect(new SyncKeyShape().accepts(key)).toBe(true);
    },
  );
  it.each(["learn:one", "battle:", "progress:lesson-1", "settings", 7, undefined])(
    "rejects %j",
    (key) => {
      expect(new SyncKeyShape().accepts(key)).toBe(false);
    },
  );
});
