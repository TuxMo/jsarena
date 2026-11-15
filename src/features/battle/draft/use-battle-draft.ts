import { useMemo } from "react";
import { useLocation, useSearchParams } from "react-router";
import type { DraftSource } from "../../../app/draft/draft-source";
import { useDraft } from "../../../app/draft/use-draft";
import { useServices } from "../../../app/services/services";
import type { Draft } from "../../../core/storage/draft";
import { BattleDraft } from "./battle-draft";
import { BattleDraftSource } from "./battle-draft-source";
import { BattleLocation } from "./battle-location";
import { CarriedDraft } from "./carried-draft";

export function useBattleDraft(): BattleDraft {
  const [params] = useSearchParams();
  const location = new BattleLocation(params);
  const controller = useDraft(useBattleDraftSource(location.draftId()));
  return new BattleDraft(controller, location.fromLesson());
}

export function useBattleDraftSource(draftId: string): DraftSource {
  const { drafts, profile, now } = useServices();
  const carried = useCarriedDraft();
  return useMemo(
    () => new BattleDraftSource({ draftId, carried }, { drafts, profile, now }),
    [draftId, carried, drafts, profile, now],
  );
}

export function useCarriedDraft(): Draft | undefined {
  const navigationState: unknown = useLocation().state;
  return useMemo(() => new CarriedDraft(navigationState).draft(), [navigationState]);
}
