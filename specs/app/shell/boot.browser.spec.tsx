import { disposeServices, specServices } from "@specs/helpers/platform/services";
import { boot } from "@src/app/shell/boot";
import { act } from "react";
import type { Root } from "react-dom/client";
import { afterEach, describe, expect, it } from "vitest";
import { page } from "vitest/browser";

let host: HTMLDivElement | undefined;
let root: Root | undefined;

afterEach(() => {
  act(() => root?.unmount());
  host?.remove();
  host = undefined;
  root = undefined;
  disposeServices();
});

function pageWithRoot(): Document {
  host = document.createElement("div");
  host.id = "root";
  document.body.append(host);
  return document;
}

describe("boot", () => {
  it("renders the app into the page's root element", async () => {
    root = await boot(pageWithRoot(), specServices);
    await expect.element(page.getByRole("link", { name: "JS Arena" })).toBeVisible();
  });

  it("explains calmly when the app cannot start", async () => {
    root = await boot(pageWithRoot(), () => Promise.reject(new Error("no worker")));
    await expect
      .element(page.getByRole("alert"))
      .toHaveTextContent("JS Arena could not start in this browser. Try reloading the page.");
  });

  it("refuses to start on a page without a root element", async () => {
    await expect(boot(document, specServices)).rejects.toThrow(
      "JS Arena needs an element with the id root",
    );
  });
});
