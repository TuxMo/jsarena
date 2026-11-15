import { DraftPage, DraftTransfer } from "@src/server/sync/drafts/transfer";
import { describe, expect, it } from "vitest";

const FORK = { itemId: "item-1", revision: 2 };

describe("DraftTransfer", () => {
  it("turns a request without a fork source into a state without one", () => {
    const content = { schemaVersion: 1, versionIds: ["a"], forkSource: null };
    expect(DraftTransfer.fromRequest("battle:x", content).state()).toEqual({
      key: "battle:x",
      schemaVersion: 1,
      versionIds: ["a"],
      forkSource: undefined,
    });
  });

  it("keeps a fork source in both directions", () => {
    const content = { schemaVersion: 1, versionIds: [], forkSource: FORK };
    const transfer = DraftTransfer.fromRequest("battle:x", content);
    expect(transfer.state().forkSource).toEqual(FORK);
    expect(transfer.record().forkSource).toEqual(FORK);
  });

  it("records a missing fork source as null", () => {
    const state = { key: "battle:x", schemaVersion: 1, versionIds: [], forkSource: undefined };
    expect(DraftTransfer.of(state).record()).toEqual({
      key: "battle:x",
      schemaVersion: 1,
      versionIds: [],
      forkSource: null,
    });
  });
});

describe("DraftPage", () => {
  it("records each draft and the next cursor", () => {
    const state = { key: "battle:x", schemaVersion: 1, versionIds: ["a"], forkSource: undefined };
    expect(new DraftPage([state], "battle:y").record()).toEqual({
      drafts: [{ key: "battle:x", schemaVersion: 1, versionIds: ["a"], forkSource: null }],
      nextCursor: "battle:y",
    });
  });
});
