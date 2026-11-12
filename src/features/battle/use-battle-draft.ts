import { useMemo } from "react";
import { useLocation, useSearchParams } from "react-router";
import { ROUTE_PARAMETERS } from "../../app/routes";
import { useServices } from "../../app/services";
import { type DraftController, type DraftSource, useDraft } from "../../app/use-draft";
import { findChallenge } from "../../core/challenges/catalog";
import type { Challenge } from "../../core/challenges/types";
import { newDraft, readDraft } from "../../core/storage/draft";
import { BATTLE_STARTER } from "./starter";

const DEFAULT_DRAFT_ID = "default";

export type BattleDraft = {
  readonly controller: DraftController | undefined;
  readonly fromLesson: Challenge | undefined;
};

export function useBattleDraft(): BattleDraft {
  const [params] = useSearchParams();
  const draftId = params.get(ROUTE_PARAMETERS.draft) ?? DEFAULT_DRAFT_ID;
  const controller = useDraft(useBattleDraftSource(draftId));
  return { controller, fromLesson: findChallenge(params.get(ROUTE_PARAMETERS.from) ?? "") };
}

function useBattleDraftSource(draftId: string): DraftSource {
  const { drafts, profile, now } = useServices();
  const carried = useCarriedDraft();
  return useMemo(
    () => ({
      load: async () => (await drafts.battleDraft(draftId)) ?? carried,
      save: (draft) => drafts.saveBattleDraft(draftId, draft),
      fallback: async () => newDraft(BATTLE_STARTER, await profile.appearance(), now()),
    }),
    [draftId, drafts, profile, now, carried],
  );
}

function useCarriedDraft() {
  const navigationState: unknown = useLocation().state;
  return useMemo(
    () => readDraft((navigationState as { draft?: unknown } | null)?.draft),
    [navigationState],
  );
}
