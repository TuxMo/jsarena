import { AppRoute, RouteParameter } from "./app-route";
export class DraftLink {
  constructor(private readonly draftId: string) {}
  path(): string {
    const query = new URLSearchParams({ [RouteParameter.DRAFT.name]: this.draftId });
    return `${AppRoute.BATTLE.path()}?${query.toString()}`;
  }
}
export class BattleLink {
  constructor(
    private readonly draftId: string,
    private readonly fromLessonId: string,
  ) {}
  path(): string {
    const origin = new URLSearchParams({ [RouteParameter.FROM.name]: this.fromLessonId });
    return `${new DraftLink(this.draftId).path()}&${origin.toString()}`;
  }
}
