import { entryOf } from "@specs/features/gallery/fixtures/bots";
import type { GalleryEntry } from "@src/app/api/endpoints/listings";
import { OpponentOption, OwnOption } from "@src/features/ranked/setup/options";
import { describe, expect, it } from "vitest";

const ENTRY = entryOf({ id: "rival-1", displayName: "Fang", ownerHandle: "grace", rating: 1180 });

describe("OwnOption", () => {
  it("names the player's monster by name and rating", () => {
    const item = { ...ENTRY, moderation: "visible", moderationReason: null, rank: 3 };
    expect(new OwnOption(item).option()).toEqual({ id: "rival-1", label: "Fang (rating 1180)" });
  });
});

describe("OpponentOption", () => {
  it("names an opponent by name, owner and rating", () => {
    expect(new OpponentOption(ENTRY as GalleryEntry).option()).toEqual({
      id: "rival-1",
      label: "Fang by grace (rating 1180)",
    });
  });
});
