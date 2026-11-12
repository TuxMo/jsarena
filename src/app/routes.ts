export const ROUTES = {
  home: "/",
  learn: "/learn",
  battle: "/battle",
  monsters: "/monsters",
} as const;

export const ROUTE_PARAMETERS = { draft: "draft", from: "from", lessonId: "lessonId" } as const;

export type BattleLink = { readonly draftId: string; readonly fromLessonId: string };

export function lessonPath(lessonId: string): string {
  return `${ROUTES.learn}/${lessonId}`;
}

export function battlePath({ draftId, fromLessonId }: BattleLink): string {
  const query = new URLSearchParams({
    [ROUTE_PARAMETERS.draft]: draftId,
    [ROUTE_PARAMETERS.from]: fromLessonId,
  });
  return `${ROUTES.battle}?${query.toString()}`;
}
