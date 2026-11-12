import { render, unmountAll } from "@specs/helpers/ui/render";
import { PageHeader, PageHeading } from "@src/core/ui/page-header";
import { afterEach, describe, expect, it } from "vitest";
import { page } from "vitest/browser";

afterEach(unmountAll);

describe("PageHeader", () => {
  it("titles the page and states its idea", async () => {
    await render(<PageHeader title="The Blind Hunter" concept="Filtering before choosing" />);
    await expect
      .element(page.getByRole("heading", { level: 1, name: "The Blind Hunter" }))
      .toBeVisible();
    await expect.element(page.getByText("Filtering before choosing")).toBeVisible();
  });

  it("names the browser tab after the page", async () => {
    await render(<PageHeader title="The Blind Hunter" concept="Filtering before choosing" />);
    expect(document.title).toBe("The Blind Hunter · JS Arena");
  });
});

describe("PageHeading", () => {
  it("shows the page's main heading and names the browser tab after it", async () => {
    await render(<PageHeading title="Monster gallery" />);
    await expect
      .element(page.getByRole("heading", { level: 1, name: "Monster gallery" }))
      .toBeVisible();
    expect(document.title).toBe("Monster gallery · JS Arena");
  });
});
