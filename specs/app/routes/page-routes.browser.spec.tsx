import { disposeServices } from "@specs/helpers/platform/services";
import { renderInApp } from "@specs/helpers/ui/in-app";
import { unmountAll } from "@specs/helpers/ui/render";
import { PageRoutes } from "@src/app/routes/page-routes";
import { Challenges } from "@src/core/challenges/catalog";
import { Suspense } from "react";
import { Routes } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import { page } from "vitest/browser";

afterEach(async () => {
  await unmountAll();
  disposeServices();
});
describe("PageRoutes", () => {
  it("shows the lesson list at the lessons path once its page has loaded", async () => {
    await renderInApp(
      <Suspense fallback={null}>
        <Routes>{PageRoutes.ALL.elements()}</Routes>
      </Suspense>,
      { path: "/learn/js" },
    );
    await expect
      .element(
        page.getByRole("link", { name: new RegExp(Challenges.createAll().all()[0].title) }).first(),
      )
      .toBeVisible();
  });
});
