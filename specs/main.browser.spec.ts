import { afterEach, describe, expect, it } from "vitest";
import { page } from "vitest/browser";

let root: HTMLDivElement | undefined;

afterEach(() => {
  root?.remove();
});

describe("main", () => {
  it("renders the app into the page's root element", async () => {
    root = document.createElement("div");
    root.id = "root";
    document.body.append(root);
    await import("@src/main");
    await expect.element(page.getByRole("link", { name: "JS Arena" })).toBeVisible();
    expect(root.querySelector(".app")).not.toBeNull();
  });
});
