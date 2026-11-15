import { Access, SourceAccess } from "@src/core/visibility/access";
import type { Entitlements } from "@src/core/visibility/entitlement";
import { NoEntitlements } from "@src/core/visibility/entitlement";
import type { ItemFacts } from "@src/core/visibility/facts";
import fc from "fast-check";
import { describe, expect, it } from "vitest";

const publicItem: ItemFacts = {
  ownerId: "owner",
  visibility: "public",
  lifecycle: "active",
  moderation: "visible",
  currentRevision: 1,
};
const privateItem: ItemFacts = { ...publicItem, visibility: "private" };
const stranger = { accountId: "stranger" };
const anonymous = { accountId: undefined };
const owner = { accountId: "owner" };
const allowAll: Entitlements = { canViewSource: () => true };

describe("SourceAccess.by", () => {
  it("grants full access to a public item for an anonymous requester", () => {
    expect(new SourceAccess(publicItem, new NoEntitlements()).by(anonymous)).toBe(Access.FULL);
  });

  it("grants full access to the owner of a private item", () => {
    expect(new SourceAccess(privateItem, new NoEntitlements()).by(owner)).toBe(Access.FULL);
  });

  it("redacts a private item for a stranger", () => {
    expect(new SourceAccess(privateItem, new NoEntitlements()).by(stranger)).toBe(Access.REDACTED);
  });

  it("redacts a private item for an anonymous requester", () => {
    expect(new SourceAccess(privateItem, new NoEntitlements()).by(anonymous)).toBe(Access.REDACTED);
  });

  it("grants full access to a private item when the entitlement allows it", () => {
    expect(new SourceAccess(privateItem, allowAll).by(stranger)).toBe(Access.FULL);
  });

  it("passes the requester and item to the entitlement", () => {
    const seen: unknown[] = [];
    const recording: Entitlements = {
      canViewSource: (requester, item) => seen.push(requester, item) > 0,
    };
    new SourceAccess(privateItem, recording).by(stranger);
    expect(seen).toEqual([stranger, privateItem]);
  });
});

describe("NoEntitlements", () => {
  it("never allows viewing a source", () => {
    const entitlements: Entitlements = new NoEntitlements();
    expect(entitlements.canViewSource(owner, privateItem)).toBe(false);
  });
});

const sourced = { id: "item-1", displayName: "Gloom", source: "return { type: 'wait' };" };

describe("Access.view", () => {
  it("keeps every field for full access", () => {
    expect(Access.FULL.view(sourced)).toEqual(sourced);
  });

  it("omits the source key entirely when redacted", () => {
    expect("source" in Access.REDACTED.view(sourced)).toBe(false);
  });

  it("keeps every other key when redacted", () => {
    expect(Access.REDACTED.view(sourced)).toEqual({ id: "item-1", displayName: "Gloom" });
  });

  it("serializes a redacted view without a source property", () => {
    expect(JSON.stringify(Access.REDACTED.view(sourced))).not.toContain("source");
  });
});

describe("Access.isFull", () => {
  it("is true only for full access", () => {
    expect([Access.FULL.isFull(), Access.REDACTED.isFull()]).toEqual([true, false]);
  });
});

const accountIds = fc.stringMatching(/^[a-z]{1,6}$/);
const strangerOf = (ownerId: string) => accountIds.filter((accountId) => accountId !== ownerId);
const requesters = fc.oneof(fc.constant(undefined), accountIds);
describe("SourceAccess.by properties", () => {
  it("always grants full access to a public item", () => {
    fc.assert(
      fc.property(accountIds, requesters, (ownerId, accountId) => {
        const item = { ...publicItem, ownerId };
        expect(new SourceAccess(item, new NoEntitlements()).by({ accountId })).toBe(Access.FULL);
      }),
    );
  });
  it("always grants full access to the owner of a private item", () => {
    fc.assert(
      fc.property(accountIds, (ownerId) => {
        const item = { ...privateItem, ownerId };
        const access = new SourceAccess(item, new NoEntitlements()).by({ accountId: ownerId });
        expect(access).toBe(Access.FULL);
      }),
    );
  });
  it("never grants a private item to a requester who is neither owner nor entitled", () => {
    fc.assert(
      fc.property(
        accountIds.chain((ownerId) => fc.tuple(fc.constant(ownerId), strangerOf(ownerId))),
        ([ownerId, accountId]) => {
          const item = { ...privateItem, ownerId };
          expect(new SourceAccess(item, new NoEntitlements()).by({ accountId })).toBe(
            Access.REDACTED,
          );
          expect(new SourceAccess(item, new NoEntitlements()).by({ accountId: undefined })).toBe(
            Access.REDACTED,
          );
        },
      ),
    );
  });
  it("grants a private item to any requester the entitlement allows", () => {
    fc.assert(
      fc.property(accountIds, requesters, (ownerId, accountId) => {
        const item = { ...privateItem, ownerId };
        expect(new SourceAccess(item, allowAll).by({ accountId })).toBe(Access.FULL);
      }),
    );
  });
});
describe("Access.view properties", () => {
  const sourced = fc.record({ source: fc.string() }).chain((core) =>
    fc
      .dictionary(
        fc.stringMatching(/^[a-z]{1,8}$/).filter((key) => key !== "source"),
        fc.string(),
      )
      .map((rest) => ({ ...rest, ...core })),
  );
  it("returns the item unchanged for full access", () => {
    fc.assert(
      fc.property(sourced, (item) => {
        expect(Access.FULL.view(item)).toEqual(item);
      }),
    );
  });
  it("leaves exactly the keys of the full view minus source when redacted", () => {
    fc.assert(
      fc.property(sourced, (item) => {
        const expected = Object.keys(item).filter((key) => key !== "source");
        expect(Object.keys(Access.REDACTED.view(item)).sort()).toEqual(expected.sort());
      }),
    );
  });
  it("never serializes the source text of a redacted view", () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 8 }).map((text) => `S${text}`),
        (source) => {
          const view = Access.REDACTED.view({ id: "item", source });
          expect(JSON.stringify(view)).toBe('{"id":"item"}');
        },
      ),
    );
  });
});
