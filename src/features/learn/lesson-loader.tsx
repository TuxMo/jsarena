import { Loading } from "../../app/shell/loading";
import type { Lesson } from "../../core/challenges/catalog";
import EN from "../../core/ui/locale/en.json";
import { useBattleCarry } from "./draft/use-battle-carry";
import { useLessonDraft } from "./draft/use-lesson-draft";
import { LessonWorkspace } from "./lesson-workspace";
export type LessonLoaderProps = { readonly lesson: Lesson };
export function LessonLoader({ lesson }: LessonLoaderProps) {
  const draft = useLessonDraft(lesson);
  const carry = useBattleCarry();
  return (
    <>
      {draft.show({
        loading: () => <Loading text={EN.workbench.loading} />,
        ready: (controller) => (
          <LessonWorkspace
            lesson={lesson}
            controller={controller}
            tryInBattle={() => carry.once(lesson, controller.draft())}
          />
        ),
      })}
    </>
  );
}
