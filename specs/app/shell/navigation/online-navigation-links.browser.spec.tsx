import { render, unmountAll } from "@specs/helpers/ui/render";
import { HeaderNavigation, OnlineNavigationLinks } from "@src/app/shell/navigation/app-header";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import { page } from "vitest/browser";

afterEach(() => {
  vi.unstubAllEnvs();
  return unmountAll();
});

describe("OnlineNavigationLinks", () => {
  it("links local development to both unfinished online pages", async () => {
    await render(
      <MemoryRouter>
        <OnlineNavigationLinks />
      </MemoryRouter>,
    );
    await expect
      .element(page.getByRole("link", { name: "Gallery" }))
      .toHaveAttribute("href", "/gallery");
    await expect
      .element(page.getByRole("link", { name: "Leaderboard" }))
      .toHaveAttribute("href", "/leaderboard");
  });

  it("shows the links from the header when local development enables them", async () => {
    vi.stubEnv("MODE", "development");
    vi.stubEnv("VITE_ONLINE_NAVIGATION", "enabled");
    await render(
      <MemoryRouter>
        <HeaderNavigation />
      </MemoryRouter>,
    );
    await expect.element(page.getByRole("link", { name: "Gallery" })).toBeVisible();
    await expect.element(page.getByRole("link", { name: "Leaderboard" })).toBeVisible();
  });
});
