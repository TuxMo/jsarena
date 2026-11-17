import type { DraftControls } from "../../app/draft/draft-controls";
import { Confirm } from "../../app/workbench/confirm/confirm";
import type { TrackLesson } from "../../core/challenges/track-catalog";
import type { LessonVariant } from "../../core/challenges/types";
import type { ReplacementChoice } from "./draft/replacement";
import { useReplacement } from "./draft/use-replacement";
import { LessonScreen } from "./lesson-screen";
import { useLessonRun } from "./run/use-lesson-run";

export type LessonWorkspaceProps = {
  readonly lesson: TrackLesson;
  readonly controller: DraftControls;
  readonly tryInBattle: () => Promise<void>;
};

export type ReplacementConfirmProps = {
  readonly replacement: ReplacementChoice;
  readonly controller: DraftControls;
  readonly variant: LessonVariant;
};

export function LessonWorkspace({ lesson, controller, tryInBattle }: LessonWorkspaceProps) {
  const run = useLessonRun(lesson, controller.draft());
  const replacement = useReplacement();
  const onBattle = () => void tryInBattle();
  return (
    <article className="lesson">
      <LessonScreen
        lesson={lesson}
        controller={controller}
        run={run}
        replacement={replacement}
        onBattle={onBattle}
      />
      <ReplacementConfirm
        replacement={replacement}
        controller={controller}
        variant={lesson.variant}
      />
    </article>
  );
}

export function ReplacementConfirm({ replacement, controller, variant }: ReplacementConfirmProps) {
  return (
    <>
      {replacement.show({
        none: () => null,
        asked: (question) => (
          <Confirm
            question={question}
            onConfirm={() => replacement.confirm(controller, variant)}
            onCancel={() => replacement.cancel()}
          />
        ),
      })}
    </>
  );
}
