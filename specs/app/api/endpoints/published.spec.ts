import { PublishedItems } from "@src/app/api/endpoints/published";
import { describe, expect, it } from "vitest";

const entry = {
  id: "i1",
  displayName: "Gloom",
  description: "Waits beside the exit.",
  ownerHandle: "ada",
  appearance: {
    seed: 7,
    generatorVersion: 2,
    recipe: {
      silhouette: "ghost",
      paletteId: "moonlight",
      eyes: "round",
      mouth: "grin",
      accessory: "none",
    } as const,
  },
  firstPublishedAt: 100,
  revision: 2,
  rating: 1200,
  ranked: false,
  verifiedMatches: 0,
  verifiedWins: 0,
  forkedFrom: null,
};
const body = {
  versionId: "v1",
  language: "javascript",
  source: "return 1;",
  displayName: "Gloom",
  description: "Waits beside the exit.",
  appearance: {
    seed: 7,
    generatorVersion: 2,
    recipe: {
      silhouette: "ghost",
      paletteId: "moonlight",
      eyes: "round",
      mouth: "grin",
      accessory: "none",
    } as const,
  },
  forkSource: null,
  visibility: "public",
} as const;

describe("PublishedItems", () => {
  it("reads a bot page by an encoded identifier", () => {
    expect(PublishedItems.API.bot("a b").terms).toMatchObject({
      path: "/api/published/a%20b",
      access: "public",
    });
  });

  it("accepts a bot page with its source and with the source withheld", () => {
    const shape = PublishedItems.API.bot("i1").response;
    const fields = {
      ...entry,
      language: "javascript",
      ownedByRequester: false,
      visibility: "public",
    };
    const open = { ...fields, source: "return 1;" };
    const redacted = fields;
    expect([shape.parse(open).isAccepted(), shape.parse(redacted).isAccepted()]).toEqual([
      true,
      true,
    ]);
  });

  it("rejects a bot page whose source is over 32768 bytes", () => {
    const source = "a".repeat(32769);
    const page = { ...entry, language: "javascript", source };
    expect(PublishedItems.API.bot("i1").response.parse(page).isAccepted()).toBe(false);
  });

  it("lists the owner's items with a session and moderation state", () => {
    const shape = PublishedItems.API.own().response;
    const own = { ...entry, moderation: "visible", moderationReason: null, rank: 3 };
    expect([
      PublishedItems.API.own().terms.access,
      shape.parse({ items: [own] }).isAccepted(),
    ]).toEqual(["session", true]);
  });

  it("publishes a new item with the body", () => {
    expect(PublishedItems.API.publish(body).terms).toMatchObject({
      method: "POST",
      path: "/api/published",
      body,
    });
  });

  it("accepts the published identifier and revision only", () => {
    const shape = PublishedItems.API.publish(body).response;
    expect([
      shape.parse({ itemId: "i1", revision: 1 }).isAccepted(),
      shape.parse({ itemId: "i1" }).isAccepted(),
    ]).toEqual([true, false]);
  });

  it("republishes, edits, and unpublishes under the item path", () => {
    const edit = {
      displayName: "Gloom",
      description: "Waits beside the exit.",
      appearance: body.appearance,
      visibility: "public",
    };
    expect(PublishedItems.API.republish("i1", body).terms).toMatchObject({
      method: "PUT",
      path: "/api/published/i1",
    });
    expect(PublishedItems.API.edit("i1", edit).terms).toMatchObject({
      method: "PATCH",
      body: edit,
    });
    expect(PublishedItems.API.unpublish("i1").terms).toMatchObject({
      method: "DELETE",
      access: "session",
    });
  });

  it("reports an item with a reason and needs a session", () => {
    expect(PublishedItems.API.report("i1", "copied").terms).toMatchObject({
      method: "POST",
      path: "/api/reports",
      access: "session",
      body: { kind: "item", target: "i1", reason: "copied" },
    });
  });
  it("accepts only the report identifier in reply", () => {
    const shape = PublishedItems.API.report("i1", "other").response;
    expect([shape.parse({ reportId: "r1" }).isAccepted(), shape.parse({}).isAccepted()]).toEqual([
      true,
      false,
    ]);
  });
});
