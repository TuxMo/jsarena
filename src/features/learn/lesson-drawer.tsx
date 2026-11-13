import { PlayerApiPanel } from "../../app/workbench/player-api-panel";
import { Drawer } from "../../app/workspace/drawer";
import { ProblemsPane } from "../../app/workspace/problems-pane";
import { DRAWER_TABS } from "../../app/workspace/use-drawer-tab";
import type { Lesson } from "../../core/challenges/catalog";
import type { Diagnostic } from "../../core/contracts/decision";
import { EN } from "../../core/ui/locale/en";
import { Completion } from "./completion";
import { Hints } from "./hints";
import type { LessonRun } from "./use-lesson-run";

export type LessonDrawerProps = {
  readonly lesson: Lesson;
  readonly run: LessonRun;
  readonly diagnostic: Diagnostic | undefined;
  readonly onBattle: () => void;
  readonly onReveal: () => void;
};

type ResultsPaneProps = Pick<LessonDrawerProps, "lesson" | "run" | "onBattle">;

export function LessonDrawer({ lesson, run, diagnostic, onBattle, onReveal }: LessonDrawerProps) {
  const tabs = [
    {
      id: DRAWER_TABS.results,
      label: EN.drawer.results,
      content: <ResultsPane lesson={lesson} run={run} onBattle={onBattle} />,
    },
    {
      id: DRAWER_TABS.problems,
      label: EN.drawer.problems,
      content: <ProblemsPane diagnostic={diagnostic} language={lesson.variant.language} />,
    },
    {
      id: DRAWER_TABS.hints,
      label: EN.drawer.hints,
      content: <Hints variant={lesson.variant} onReveal={onReveal} />,
    },
    { id: DRAWER_TABS.api, label: EN.drawer.api, content: <PlayerApiPanel /> },
  ];
  return <Drawer tabs={tabs} problem={diagnostic !== undefined} results={run.finished} />;
}

function ResultsPane({ lesson, run, onBattle }: ResultsPaneProps) {
  return (
    <>
      {run.finished === undefined && <p>{EN.drawer.noResults}</p>}
      {run.stale && <p className="notice">{EN.learn.changed}</p>}
      {run.finished?.passed && !run.stale && <Completion lesson={lesson} onBattle={onBattle} />}
    </>
  );
}
