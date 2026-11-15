import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { RoutesCheck } from "../../../../scripts/release/checks/routes.ts";
import { RepositoryTexts } from "../../../../scripts/release/facts/texts.ts";
import { TrackedFiles } from "../../../../scripts/release/facts/tracked-files.ts";

const REAL_APP = readFileSync("src/app/routes/page-routes.tsx", "utf8");
const REAL_ROUTES = readFileSync("src/app/routes/app-route.ts", "utf8");
function outcome(app: string, routes: string) {
  const contents = new Map([
    ["src/app/routes/page-routes.tsx", app],
    ["src/app/routes/app-route.ts", routes],
  ]);
  const tracked = new TrackedFiles([], []);
  const texts = new RepositoryTexts(contents, {});
  return new RoutesCheck().result(tracked, texts);
}
describe("RoutesCheck", () => {
  it("passes on the real app and its route table", () => {
    expect(outcome(REAL_APP, REAL_ROUTES).isPassed()).toBe(true);
  });
  it("fails when the battle route is missing from the route table", () => {
    const routes = REAL_ROUTES.replace('new AppRoute("/battle")', 'new AppRoute("/elsewhere")');
    const result = outcome(REAL_APP, routes);
    expect([result.isPassed(), result.detail()]).toEqual([false, "Missing route: battle"]);
  });
  it("fails when the app does not route to the learn page", () => {
    const app = REAL_APP.replaceAll("AppRoute.LEARN", "AppRoute.HOME");
    const result = outcome(app, REAL_ROUTES);
    expect([result.isPassed(), result.detail()]).toEqual([false, "Missing route: learn"]);
  });
});
