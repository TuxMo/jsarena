import { disposeServices, specServices } from "@specs/helpers/platform/services";
import { Application } from "@src/app/shell/application";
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

describe("Application", () => {
  it("renders the app into the page's root element", async () => {
    root = await new Application(pageWithRoot(), specServices).start();
    await expect.element(page.getByRole("link", { name: "JS Arena" })).toBeVisible();
  });
  it("explains calmly when the app cannot start", async () => {
    root = await new Application(pageWithRoot(), () =>
      Promise.reject(new Error("no worker")),
    ).start();
    await expect
      .element(page.getByRole("alert"))
      .toHaveTextContent("JS Arena could not start in this browser. Try reloading the page.");
  });
  it("refuses to start on a page without a root element", async () => {
    await expect(new Application(document, specServices).start()).rejects.toThrow(
      "JS Arena needs an element with the id root",
    );
  });
});
