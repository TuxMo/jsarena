import { useMemo } from "react";
import type { DraftSource } from "../../../app/draft/draft-source";
import { useDraft } from "../../../app/draft/use-draft";
import { useServices } from "../../../app/services/services";
import type { Lesson } from "../../../core/challenges/catalog";
import { LessonDraft } from "./lesson-draft";
import { LessonDraftSource } from "./lesson-draft-source";
export function useLessonDraft(lesson: Lesson): LessonDraft {
  return new LessonDraft(useDraft(useLessonDraftSource(lesson)));
}
export function useLessonDraftSource({ challenge, variant }: Lesson): DraftSource {
  const { drafts, profile, now } = useServices();
  return useMemo(
    () => new LessonDraftSource({ challenge, variant }, { drafts, profile, now }),
    [challenge, variant, drafts, profile, now],
  );
}
