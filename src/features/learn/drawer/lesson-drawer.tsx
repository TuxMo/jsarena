import { Drawer } from "../../../app/workspace/drawer";
import type { TrackLesson } from "../../../core/challenges/track-catalog";
import type { Diagnostic } from "../../../core/contracts/decision";
import type { LessonRun } from "../run/lesson-run";
import { LessonTabs } from "./lesson-tabs";

export type LessonDrawerProps = {
  readonly lesson: TrackLesson;
  readonly run: LessonRun;
  readonly diagnostic: Diagnostic | undefined;
  readonly onBattle: () => void;
  readonly onReveal: () => void;
};

export function LessonDrawer(props: LessonDrawerProps) {
  const { run, diagnostic } = props;
  const tabs = new LessonTabs(props).tabs();
  return <Drawer tabs={tabs} problem={diagnostic !== undefined} results={run.finished()} />;
}
