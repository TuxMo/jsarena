import { useMemo, useRef, useState } from "react";
import { type NavigateFunction, useNavigate } from "react-router";
import { battlePath } from "../../app/routes";
import { type Services, useServices } from "../../app/services";
import { type DraftController, type DraftSource, useDraft } from "../../app/use-draft";
import type { Lesson } from "../../core/challenges/catalog";
import type { LessonVariant } from "../../core/challenges/types";
import { type Draft, newDraft } from "../../core/storage/draft";

export const REPLACEMENTS = { reset: "reset", solution: "solution" } as const;

export type ReplacementKind = (typeof REPLACEMENTS)[keyof typeof REPLACEMENTS];

export type LessonDraft = {
  readonly controller: DraftController | undefined;
  readonly tryInBattle: () => Promise<void>;
};

export type Replacement = {
  readonly pending: ReplacementKind | undefined;
  readonly ask: (kind: ReplacementKind) => void;
  readonly confirm: () => void;
  readonly cancel: () => void;
};

const REPLACEMENT_SOURCES: Readonly<Record<ReplacementKind, (variant: LessonVariant) => string>> = {
  [REPLACEMENTS.reset]: (variant) => variant.starter,
  [REPLACEMENTS.solution]: (variant) => variant.solution,
};

export function useLessonDraft(lesson: Lesson): LessonDraft {
  const controller = useDraft(useLessonDraftSource(lesson));
  const tryInBattle = useTryInBattle(lesson);
  return { controller, tryInBattle: () => tryInBattle((controller as DraftController).draft) };
}

export function useReplacement(controller: DraftController, variant: LessonVariant): Replacement {
  const [pending, setPending] = useState<ReplacementKind | undefined>(undefined);
  const confirm = () => {
    controller.replace(REPLACEMENT_SOURCES[pending as ReplacementKind](variant));
    setPending(undefined);
  };
  return { pending, ask: setPending, confirm, cancel: () => setPending(undefined) };
}

function useLessonDraftSource({ challenge, variant }: Lesson): DraftSource {
  const { drafts, profile, now } = useServices();
  return useMemo(() => {
    const strategy = { language: variant.language, source: variant.starter };
    return {
      load: () => drafts.learnDraft(challenge.id, variant.language),
      save: (draft) => drafts.saveLearnDraft(challenge.id, draft),
      fallback: async () => newDraft(strategy, await profile.appearance(), now()),
    };
  }, [challenge, variant, drafts, profile, now]);
}

type Transfer = {
  readonly services: Services;
  readonly navigate: NavigateFunction;
  readonly lessonId: string;
};

function useTryInBattle(lesson: Lesson): (draft: Draft) => Promise<void> {
  const transfer = {
    services: useServices(),
    navigate: useNavigate(),
    lessonId: lesson.challenge.id,
  };
  const started = useRef(false);
  return async (draft) => {
    const first = !started.current;
    started.current = true;
    return first ? carryToBattle(transfer, draft) : undefined;
  };
}

async function carryToBattle(
  { services, navigate, lessonId }: Transfer,
  draft: Draft,
): Promise<void> {
  const draftId = services.newId();
  const battleDraft = newDraft(draft.strategy, draft.appearance, services.now());
  await services.drafts.saveBattleDraft(draftId, battleDraft);
  navigate(battlePath({ draftId, fromLessonId: lessonId }), { state: { draft: battleDraft } });
}
