import { RouteParameter } from "../../../app/routes/app-route";
import { Challenges } from "../../../core/challenges/catalog";
import type { Challenge } from "../../../core/challenges/types";

export class BattleLocation {
  private static readonly DEFAULT_DRAFT_ID = "default";

  constructor(private readonly params: URLSearchParams) {}

  draftId(): string {
    return this.params.get(RouteParameter.DRAFT.name) ?? BattleLocation.DEFAULT_DRAFT_ID;
  }

  fromLesson(): Challenge | undefined {
    return Challenges.createAll().find(this.params.get(RouteParameter.FROM.name) ?? "");
  }
}
