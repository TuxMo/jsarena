import { disposeServices, specServices } from "@specs/helpers/platform/services";
import { ErrorCatcher } from "@specs/helpers/ui/error-boundary";
import { render, unmountAll } from "@specs/helpers/ui/render";
import { expectText } from "@specs/helpers/ui/text";
import { App } from "@src/app/app";
import { ServiceComposer } from "@src/app/services/composer";
import { type Services, useServices } from "@src/app/services/services";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import { page, userEvent } from "vitest/browser";

afterEach(async () => {
  await unmountAll();
  disposeServices();
});

async function visit(path: string, services?: Services) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App services={services ?? (await specServices())} />
    </MemoryRouter>,
  );
}

describe("landing page", () => {
  it("states the promise and offers both modes", async () => {
    await visit("/");
    await expect
      .element(
        page.getByRole("heading", {
          level: 1,
          name: "Conquer the parts of JavaScript that scare you.",
        }),
      )
      .toBeVisible();
    await expect
      .element(page.getByRole("link", { name: "Start learning" }))
      .toHaveAttribute("href", "/learn/js/wandering-skeleton");
    await expect
      .element(page.getByRole("link", { name: "Enter the pit" }))
      .toHaveAttribute("href", "/battle");
  });

  it("says no account is needed", async () => {
    await visit("/");
    await expect
      .element(page.getByText("No account needed. Your progress stays in this browser."))
      .toBeVisible();
  });
});

describe("navigation", () => {
  it("links to Learn and Battle from every page", async () => {
    await visit("/nowhere");
    const navigation = page.getByRole("navigation", { name: "Main" });
    await expect.element(navigation.getByRole("link", { name: "Learn" })).toBeVisible();
    await expect.element(navigation.getByRole("link", { name: "Battle" })).toBeVisible();
  });

  it("names the browser tab after the page being shown", async () => {
    await visit("/learn");
    await expect.poll(() => document.title, { timeout: 5_000 }).toBe("Haunted Runtime · JS Arena");
    await userEvent.click(page.getByRole("link", { name: "Battle" }));
    await expect.poll(() => document.title, { timeout: 5_000 }).toBe("Monster Pit · JS Arena");
  });
  it("explains a page that does not exist", async () => {
    await visit("/nowhere");
    await expect.element(page.getByRole("heading", { name: "This crypt is empty" })).toBeVisible();
  });
});

describe("lesson list", () => {
  it("lists lessons in order", async () => {
    await visit("/learn/js");
    const titles = page.getByRole("list", { name: "Lessons" }).getByRole("link");
    await expectText(titles.nth(0), /The Wandering Skeleton/);
    await expectText(titles.nth(3), /The Abyss Stalker/);
  });

  it("marks completed lessons in words", async () => {
    const services = await specServices();
    await services.progress.markCompleted({ id: "endless-patrol", version: 1 }, "javascript");
    await visit("/learn/algo", services);
    await expect
      .element(page.getByRole("link", { name: /The Endless Patrol.*Completed/ }))
      .toBeVisible();
  });
});

describe("motion setting", () => {
  it("remembers the chosen motion preference", async () => {
    const services = await specServices();
    await visit("/", services);
    await userEvent.click(page.getByText("Preferences"));
    await userEvent.click(page.getByLabelText(/^Motion:/).element());
    await userEvent.click(page.getByRole("option", { name: "Reduced" }));
    await expect.poll(() => services.settings.load()).toEqual({ motion: "reduced" });
  });

  it("starts with the saved preference", async () => {
    const services = await specServices();
    await services.settings.save({ motion: "full" });
    await visit("/", services);
    await userEvent.click(page.getByText("Preferences"));
    await expect.element(page.getByLabelText(/^Motion:/)).toHaveTextContent("Full");
  });
});

describe("without local storage", () => {
  it("tells the player that saves are off", async () => {
    const services = await new ServiceComposer({ indexedDB: undefined }).compose();
    await visit("/", services);
    await expect
      .element(page.getByText("Saves are off in this browser. Export your strategy to keep it."))
      .toBeVisible();
    services.runtimes.dispose();
  });

  it("keeps a lesson playable with the code in the editor", async () => {
    const services = await new ServiceComposer({ indexedDB: undefined }).compose();
    await visit("/learn/js/wandering-skeleton", services);
    await expectText(
      page.getByRole("textbox", { name: "Strategy code" }),
      /return cell !== "wall";/,
    );
    await userEvent.click(page.getByRole("button", { name: "Play" }));
    await expect
      .element(page.getByText("The crypt: Stepped on a trap."), { timeout: 15_000 })
      .toBeVisible();
    services.runtimes.dispose();
  });
});

function Consumer() {
  useServices();
  return null;
}

describe("useServices", () => {
  it("explains that it needs the app around it", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    await render(
      <ErrorCatcher>
        <Consumer />
      </ErrorCatcher>,
    );
    await expect
      .element(page.getByRole("alert"))
      .toHaveTextContent("Services are not available outside the app");
  });
});
