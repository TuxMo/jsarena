import { DeletionRoutes } from "../accounts/deletion-routes";
import { AccountRoutes } from "../accounts/routes";
import { BrowseRoutes } from "../gallery/browse-routes";
import { ItemRoutes } from "../gallery/item-routes";
import { PublishRoutes } from "../gallery/publish-routes";
import { LeaderboardRoutes } from "../leaderboard/routes";
import { ChallengeRoutes } from "../matches/challenge-routes";
import { ResultRoutes } from "../matches/result-routes";
import { OwnerRoutes } from "../moderation/owner-routes";
import { ReportRoutes } from "../moderation/report-routes";
import { DraftRoutes } from "../sync/draft-routes";
import { ProgressRoutes } from "../sync/progress-routes";
import { VersionRoutes } from "../sync/version-routes";
import type { Access } from "./access/access";
import type { Endpoint } from "./endpoints";
import { HealthRoutes } from "./health-routes";
import type { RouteSet } from "./route-set";
export class RouteRegistry {
  constructor(private readonly sets: readonly RouteSet[]) {}
  static standard(access: Access): RouteRegistry {
    return new RouteRegistry([
      new HealthRoutes(access),
      new AccountRoutes(access),
      new DeletionRoutes(access),
      new VersionRoutes(access),
      new DraftRoutes(access),
      new ProgressRoutes(access),
      new BrowseRoutes(access),
      new PublishRoutes(access),
      new ItemRoutes(access),
      new LeaderboardRoutes(access),
      new ChallengeRoutes(access),
      new ResultRoutes(access),
      new ReportRoutes(access),
      new OwnerRoutes(access),
    ]);
  }
  routes(): readonly Endpoint[] {
    return this.sets.flatMap((set) => set.routes());
  }
}
