import { render, unmountAll } from "@specs/helpers/ui/render";
import { StatusFeed, SyncStatus } from "@src/app/sync/status";
import { SyncStatusText } from "@src/app/sync/sync-status";
import { act } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { page } from "vitest/browser";

afterEach(unmountAll);

describe("SyncStatusText", () => {
  it("says synced when everything is saved", async () => {
    await render(<SyncStatusText feed={new StatusFeed()} />);
    await expect.element(page.getByRole("status")).toHaveTextContent("Synced");
  });

  it("follows the status as it changes, in words", async () => {
    const feed = new StatusFeed();
    await render(<SyncStatusText feed={feed} />);
    await act(async () => feed.set(SyncStatus.SYNCING));
    await expect.element(page.getByRole("status")).toHaveTextContent("Syncing");
    await act(async () => feed.set(SyncStatus.FAILED));
    await expect.element(page.getByRole("status")).toHaveTextContent("Sync failed");
    await act(async () => feed.set(SyncStatus.OFFLINE));
    await expect.element(page.getByRole("status")).toHaveTextContent("Offline");
  });

  it("announces changes politely instead of interrupting", async () => {
    await render(<SyncStatusText feed={new StatusFeed()} />);
    await expect.element(page.getByRole("status")).toHaveAttribute("aria-live", "polite");
  });

  it("stops listening when it leaves the page", async () => {
    const feed = new StatusFeed();
    const view = await render(<SyncStatusText feed={feed} />);
    await view.unmount();
    expect(() => feed.set(SyncStatus.FAILED)).not.toThrow();
  });
});
