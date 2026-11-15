import { Done, Failed, MarkerUrl, NoMarker } from "@src/app/account/session/callback/marker";
import { describe, expect, it } from "vitest";

describe("appending a marker", () => {
  it("adds the marker to a page and keeps its query", () => {
    expect(new Done().appendedTo("/learn/a?x=1")).toBe("/learn/a?x=1&auth=done");
  });

  it("replaces an older marker", () => {
    expect(new Done().appendedTo("/learn?auth=failed")).toBe("/learn?auth=done");
  });

  it("marks a failed sign-in", () => {
    expect(new Failed().appendedTo("/learn")).toBe("/learn?auth=failed");
  });
});

describe("MarkerUrl.without", () => {
  it("removes the marker and the provider error but keeps the rest", () => {
    expect(new MarkerUrl("/learn?auth=done&error=access_denied&x=1#top").without()).toBe(
      "/learn?x=1#top",
    );
  });

  it("leaves a page without a marker alone", () => {
    expect(new MarkerUrl("/battle?draft=a").without()).toBe("/battle?draft=a");
  });
});

describe("MarkerUrl.marker", () => {
  it("reads a finished sign-in", () => {
    expect(new MarkerUrl("/learn?auth=done").marker()).toBeInstanceOf(Done);
  });

  it("reads a failed sign-in", () => {
    expect(new MarkerUrl("/learn?auth=failed").marker()).toBeInstanceOf(Failed);
  });

  it("treats a provider error beside a finished marker as failed", () => {
    expect(new MarkerUrl("/learn?auth=done&error=access_denied").marker()).toBeInstanceOf(Failed);
  });

  it("ignores a page with no marker, even when it has an error parameter", () => {
    const pages = ["/learn", "/learn?error=x", "/learn?auth=other"];
    expect(pages.map((page) => new MarkerUrl(page).marker() instanceof NoMarker)).toEqual([
      true,
      true,
      true,
    ]);
  });
});
