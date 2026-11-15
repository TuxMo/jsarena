import type { RepositoryTexts } from "../facts/texts.ts";
import type { TrackedFiles } from "../facts/tracked-files.ts";
import { Listing } from "../results/listing.ts";
import type { CheckResult } from "../results/result.ts";
import type { ReleaseCheck } from "./release-check.ts";

interface RouteNeedles {
  readonly name: string;
  readonly table: string;
  readonly app: string;
}

export class RoutesCheck implements ReleaseCheck {
  private static readonly LISTING = new Listing("routes", {
    ok: "Learn and Battle routes exist",
    problem: "Missing route",
  });
  private static readonly ROUTES: readonly RouteNeedles[] = [
    { name: "learn", table: 'new AppRoute("/learn")', app: "AppRoute.LEARN" },
    { name: "battle", table: 'new AppRoute("/battle")', app: "AppRoute.BATTLE" },
  ];
  private static readonly APP_FILE = "src/app/routes/page-routes.tsx";
  private static readonly ROUTES_FILE = "src/app/routes/app-route.ts";

  result(_tracked: TrackedFiles, texts: RepositoryTexts): CheckResult {
    const missing = RoutesCheck.ROUTES.filter((route) => !this.isRouted(route, texts));
    return RoutesCheck.LISTING.result(missing.map((route) => route.name));
  }

  private isRouted(route: RouteNeedles, texts: RepositoryTexts): boolean {
    const app = texts.textOf(RoutesCheck.APP_FILE);
    const table = texts.textOf(RoutesCheck.ROUTES_FILE);
    return table.includes(route.table) && app.includes(route.app);
  }
}
