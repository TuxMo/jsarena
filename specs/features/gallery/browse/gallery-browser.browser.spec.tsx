import {
  entryOf,
  failureReply,
  jsonReply,
  type Recording,
  recordingClient,
} from "@specs/features/gallery/fixtures/bots";
import { disposeServices } from "@specs/helpers/platform/services";
import { renderInApp } from "@specs/helpers/ui/in-app";
import { unmountAll } from "@specs/helpers/ui/render";
import { Anonymous } from "@src/app/account/session/state";
import { GalleryBrowser } from "@src/features/gallery/browse/gallery-browser";
import { afterEach, describe, expect, it } from "vitest";
import { page, userEvent } from "vitest/browser";

afterEach(async () => {
  await unmountAll();
  disposeServices();
});

const pageOf = (items: unknown[], nextCursor: string | null = null) =>
  jsonReply({ items, nextCursor });

async function open(recording: Recording) {
  return renderInApp(<GalleryBrowser client={recording.client} />);
}

const signedOut = new Anonymous();

describe("GalleryBrowser", () => {
  it("lists published monsters without a session", async () => {
    const recording = recordingClient(() => pageOf([entryOf()]), signedOut);
    await open(recording);
    await expect.element(page.getByRole("heading", { name: "Gloom" })).toBeVisible();
    expect(recording.requests).toEqual([{ path: "/api/gallery", method: "GET", body: undefined }]);
  });

  it("shows the owner's handle and the first-published date on each entry", async () => {
    await open(recordingClient(() => pageOf([entryOf()])));
    await expect.element(page.getByText("by ada")).toBeVisible();
    await expect.element(page.getByText("First published Oct 31, 2026")).toBeVisible();
  });

  it("labels the truthful unverified competitive state and current rating", async () => {
    await open(recordingClient(() => pageOf([entryOf()])));
    await expect.element(page.getByText("Unranked")).toBeVisible();
    await expect.element(page.getByText("Rating 1234")).toBeVisible();
  });

  it("shows the owner's description when one was provided", async () => {
    await open(recordingClient(() => pageOf([entryOf()])));
    await expect.element(page.getByText("Waits beside the exit.")).toBeVisible();
  });

  it("adds no empty description to an undescribed entry", async () => {
    const { container } = await open(recordingClient(() => pageOf([entryOf({ description: "" })])));
    await expect.element(page.getByRole("heading", { name: "Gloom" })).toBeVisible();
    expect(container.querySelectorAll(".gallery-entry p")).toHaveLength(2);
  });

  it("links each entry to its bot page", async () => {
    await open(recordingClient(() => pageOf([entryOf({ id: "bot-1" })])));
    const link = page.getByRole("link", { name: "View Gloom" });
    await expect.element(link).toHaveAttribute("href", "/gallery/bot-1");
  });

  it("draws every monster from a local data image and requests no other image", async () => {
    const { container } = await open(
      recordingClient(() => pageOf([entryOf(), entryOf({ id: "b2" })])),
    );
    await expect.element(page.getByRole("heading", { name: "Gloom" }).first()).toBeVisible();
    const sources = [...container.querySelectorAll("img")].map((image) => image.src);
    expect([sources.length, sources.every((source) => source.startsWith("data:"))]).toEqual([
      4,
      true,
    ]);
  });

  it("shows a forked-from link on a forked entry", async () => {
    const forkedFrom = { link: { itemId: "bot-0", handle: "bob" } };
    await open(recordingClient(() => pageOf([entryOf({ forkedFrom })])));
    await expect.element(page.getByRole("link", { name: "Forked from bob" })).toBeVisible();
  });

  it("shows plain text when the fork source is no longer available", async () => {
    const forkedFrom = { unavailable: true };
    await open(recordingClient(() => pageOf([entryOf({ forkedFrom })])));
    await expect
      .element(page.getByText("forked from a bot that is no longer available"))
      .toBeVisible();
  });

  it("says nothing is published and offers no retry when the gallery is empty", async () => {
    await open(recordingClient(() => pageOf([])));
    await expect.element(page.getByText("No monsters are published yet.")).toBeVisible();
    expect(page.getByRole("button", { name: "Try again" }).elements()).toHaveLength(0);
  });

  it("explains the failure and offers a retry that loads the list", async () => {
    let healthy = false;
    const recording = recordingClient(() =>
      healthy ? pageOf([entryOf()]) : failureReply("db.failed"),
    );
    await open(recording);
    await expect
      .element(page.getByText("The published monsters could not be loaded."))
      .toBeVisible();
    healthy = true;
    await userEvent.click(page.getByRole("button", { name: "Try again" }));
    await expect.element(page.getByRole("heading", { name: "Gloom" })).toBeVisible();
    expect(page.getByRole("alert").elements()).toHaveLength(0);
  });

  it("reports an unreachable service in plain words", async () => {
    await open(recordingClient(() => Promise.reject(new TypeError("offline"))));
    await expect
      .element(page.getByText("The online service could not be reached. Play continues locally."))
      .toBeVisible();
  });

  it("asks for the next page with its cursor when asked to show more", async () => {
    const recording = recordingClient((path) =>
      path === "/api/gallery"
        ? pageOf([entryOf({ id: "a", displayName: "First" })], "c1")
        : pageOf([entryOf({ id: "b", displayName: "Second" })]),
    );
    await open(recording);
    await userEvent.click(page.getByRole("button", { name: "Show more monsters" }));
    await expect.element(page.getByRole("heading", { name: "Second" })).toBeVisible();
    expect(recording.requests.map((request) => request.path)).toEqual([
      "/api/gallery",
      "/api/gallery?cursor=c1",
    ]);
  });

  it("keeps earlier pages visible when a later page fails, then retries that page", async () => {
    let healthy = false;
    const recording = recordingClient((path) => {
      if (path === "/api/gallery") {
        return pageOf([entryOf({ displayName: "First" })], "c1");
      }
      return healthy
        ? pageOf([entryOf({ id: "b", displayName: "Second" })])
        : failureReply("db.failed");
    });
    await open(recording);
    await userEvent.click(page.getByRole("button", { name: "Show more monsters" }));
    await expect.element(page.getByRole("alert")).toBeVisible();
    await expect.element(page.getByRole("heading", { name: "First" })).toBeVisible();
    healthy = true;
    await userEvent.click(page.getByRole("button", { name: "Try again" }));
    await expect.element(page.getByRole("heading", { name: "Second" })).toBeVisible();
    expect(recording.requests.at(-1)?.path).toBe("/api/gallery?cursor=c1");
  });

  it("ignores a late answer to a request made for an earlier client", async () => {
    const late = Promise.withResolvers<Response>();
    const earlier = recordingClient(() => late.promise);
    const later = recordingClient(() => pageOf([entryOf({ displayName: "Current" })]));
    const { rerender } = await renderInApp(<GalleryBrowser client={earlier.client} />);
    await rerender(<GalleryBrowser client={later.client} />);
    late.resolve(pageOf([entryOf({ displayName: "Stale" })]));
    await expect.element(page.getByRole("heading", { name: "Current" })).toBeVisible();
    expect(page.getByRole("heading", { name: "Stale" }).elements()).toHaveLength(0);
  });

  it("offers no show-more control on the last page", async () => {
    await open(recordingClient(() => pageOf([entryOf()])));
    await expect.element(page.getByRole("heading", { name: "Gloom" })).toBeVisible();
    expect(page.getByRole("button", { name: "Show more monsters" }).elements()).toHaveLength(0);
  });
});
