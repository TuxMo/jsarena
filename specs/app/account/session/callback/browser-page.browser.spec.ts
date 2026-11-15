import { BrowserPage } from "@src/app/account/session/callback/browser-page";
import { afterEach, describe, expect, it } from "vitest";

const browserPage = new BrowserPage();
const START = `${location.pathname}${location.search}${location.hash}`;
afterEach(() => history.replaceState(history.state, "", START));

describe("BrowserPage", () => {
  it("reads the path, query, and hash of the current page", () => {
    history.replaceState(history.state, "", `${location.pathname}?a=1#top`);
    expect(browserPage.current()).toBe(`${location.pathname}?a=1#top`);
  });

  it("replaces the address without adding a history entry", () => {
    const length = history.length;
    browserPage.replace(`${location.pathname}?b=2`);
    expect([location.search, history.length]).toEqual(["?b=2", length]);
  });

  it("goes to the address it is given", () => {
    browserPage.go("#went");
    expect(location.hash).toBe("#went");
  });
});
