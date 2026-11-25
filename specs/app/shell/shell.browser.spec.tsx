import { disposeServices, specServices } from "@specs/helpers/platform/services";
import { renderInApp } from "@specs/helpers/ui/in-app";
import { render, unmountAll } from "@specs/helpers/ui/render";
import { expectText } from "@specs/helpers/ui/text";
import { AccountProvider } from "@src/app/account/account-context";
import { MotionProvider } from "@src/app/motion/motion-provider";
import { ServiceComposer } from "@src/app/services/composer";
import { ServicesScope } from "@src/app/services/services-scope";
import { Shell } from "@src/app/shell/shell";
import { lazy, type ReactElement } from "react";
import { Link, MemoryRouter, Route, Routes, useSearchParams } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import { page, userEvent } from "vitest/browser";

afterEach(async () => {
  await unmountAll();
  disposeServices();
  await page.viewport(1280, 900);
});

function Broken(): ReactElement {
  throw new Error("page exploded");
}

const Forever = lazy(() => new Promise<never>(() => undefined));

function Picky() {
  const [search] = useSearchParams();
  if (search.has("fail")) {
    throw new Error("bad query");
  }
  return <h1>Picky page</h1>;
}

function Home() {
  return <Link to="/next">Next page</Link>;
}

async function visit(path: string) {
  const services = await specServices();
  return render(
    <MemoryRouter initialEntries={[path]}>
      <ServicesScope.HERE.context.Provider value={ServicesScope.HERE.held(services)}>
        <MotionProvider>
          <AccountProvider session={services.account}>
            <Routes>
              <Route element={<Shell />}>
                <Route index element={<Home />} />
                <Route path="next" element={<Link to="/">Back home</Link>} />
                <Route path="learn" element={<h1>Lessons here</h1>} />
                <Route path="broken" element={<Broken />} />
                <Route path="loading" element={<Forever />} />
                <Route path="picky" element={<Picky />} />
              </Route>
            </Routes>
            <Link to="/picky">Picky without the query</Link>
          </AccountProvider>
        </MotionProvider>
      </ServicesScope.HERE.context.Provider>
    </MemoryRouter>,
  );
}

describe("Shell", () => {
  it("links home and to both modes", async () => {
    await renderInApp(<Shell />);
    await expect.element(page.getByRole("link", { name: "JS Arena" })).toHaveAttribute("href", "/");
    await expect
      .element(page.getByRole("link", { name: "Learn" }))
      .toHaveAttribute("href", "/learn");
    await expect
      .element(page.getByRole("link", { name: "Battle" }))
      .toHaveAttribute("href", "/battle");
  });

  it("explains the motion setting from the footer preferences", async () => {
    await renderInApp(<Shell />);
    const header = page.getByRole("banner");
    const footer = page.getByRole("contentinfo");
    await expect.element(header.getByText("Preferences")).not.toBeInTheDocument();
    await expect.element(page.getByRole("combobox", { name: "Motion" })).not.toBeInTheDocument();
    await userEvent.click(footer.getByText("Preferences"));
    await expect
      .element(page.getByText("Choose how much interface animation you want to see."))
      .toBeVisible();
    await expect.element(page.getByRole("combobox", { name: "Motion" })).toBeVisible();
  });

  it("keeps navigation inside the closed mobile menu and preferences in the footer", async () => {
    await page.viewport(390, 844);
    await renderInApp(<Shell />);
    await expect.element(page.getByRole("link", { name: "Learn" })).not.toBeInTheDocument();
    await userEvent.click(page.getByText("Menu"));
    await expect.element(page.getByRole("link", { name: "Learn" })).toBeVisible();
    await expect.element(page.getByRole("contentinfo").getByText("Preferences")).toBeVisible();
  });

  it("says that results are local", async () => {
    await renderInApp(<Shell />);
    await expect
      .element(
        page.getByText(
          "Your code runs only in your browser. Results here are local and unverified.",
        ),
      )
      .toBeVisible();
  });

  it("links to the Monster Lab outside primary navigation", async () => {
    await renderInApp(<Shell />);
    const link = page.getByRole("contentinfo").getByRole("link", { name: "How monsters are made" });
    await expect.element(link).toHaveAttribute("href", "/monsters");
  });

  it("warns when saves are off", async () => {
    const services = await new ServiceComposer({ indexedDB: undefined }).compose();
    await renderInApp(<Shell />, { services });
    await expect.element(page.getByText(/Saves are off in this browser/)).toBeVisible();
    services.runtimes.dispose();
  });

  it("does not warn when saves work", async () => {
    await renderInApp(<Shell />);
    await expect.element(page.getByText(/Saves are off in this browser/)).not.toBeInTheDocument();
  });
});

describe("Shell routing", () => {
  it("offers a skip link to the page content as the first stop", async () => {
    await visit("/");
    await userEvent.keyboard("{Tab}");
    const skip = page.getByRole("link", { name: "Skip to content" });
    await expect.element(skip).toHaveFocus();
    await expect.element(skip).toHaveAttribute("href", "#main");
  });

  it("moves focus to the page content after navigating", async () => {
    await visit("/");
    await userEvent.click(page.getByRole("link", { name: "Next page" }));
    await expect.element(page.getByRole("main")).toHaveFocus();
  });

  it("moves focus to the page content when returning to the first page", async () => {
    await visit("/");
    await userEvent.click(page.getByRole("link", { name: "Next page" }));
    await userEvent.click(page.getByRole("link", { name: "Back home" }));
    await expect.element(page.getByRole("link", { name: "Next page" })).toBeVisible();
    await expect.element(page.getByRole("main")).toHaveFocus();
  });

  it("leaves focus alone on the first page", async () => {
    await visit("/");
    await expect.element(page.getByRole("main")).not.toHaveFocus();
  });

  it("keeps the navigation and explains the problem when a page breaks", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    await visit("/broken");
    await expectText(page.getByRole("alert"), /^This page ran into a problem\./);
    await expect.element(page.getByRole("link", { name: "Learn" })).toBeVisible();
  });

  it("recovers once the player goes to another page", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    await visit("/broken");
    await userEvent.click(page.getByRole("link", { name: "Learn" }));
    await expect.element(page.getByRole("heading", { name: "Lessons here" })).toBeVisible();
  });

  it("recovers when only the page's query changes", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    await visit("/picky?fail=1");
    await expect.element(page.getByRole("alert")).toBeVisible();
    await userEvent.click(page.getByRole("link", { name: "Picky without the query" }));
    await expect.element(page.getByRole("heading", { name: "Picky page" })).toBeVisible();
  });

  it("keeps the navigation while a page is loading", async () => {
    await visit("/loading");
    await expect.element(page.getByText("Lighting the candles…")).toBeVisible();
    await expect.element(page.getByRole("link", { name: "Battle" })).toBeVisible();
  });
});
