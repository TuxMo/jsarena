import { PlayerApiPanel } from "../../../app/workbench/player-api/player-api-panel";
import type { DrawerTab } from "../../../app/workspace/drawer";
import { DrawerPane } from "../../../app/workspace/drawer-pane";
import { ProblemsPane } from "../../../app/workspace/problems-pane";
import EN from "../../../core/ui/locale/en.json";
import { Hints } from "./hints";
import type { LessonDrawerProps } from "./lesson-drawer";
import { LessonResults } from "./lesson-results";
export class LessonTabs {
  constructor(private readonly props: LessonDrawerProps) {}
  tabs(): DrawerTab[] {
    return [this.results(), this.problems(), this.hints(), this.api()];
  }
  private results(): DrawerTab {
    const { lesson, run, onBattle } = this.props;
    const content = <LessonResults lesson={lesson} run={run} onBattle={onBattle} />;
    return { id: DrawerPane.RESULTS.name, label: EN.drawer.results, content };
  }
  private problems(): DrawerTab {
    const { lesson, diagnostic } = this.props;
    const { variant } = lesson;
    const content = <ProblemsPane diagnostic={diagnostic} language={variant.language} />;
    return { id: DrawerPane.PROBLEMS.name, label: EN.drawer.problems, content };
  }
  private hints(): DrawerTab {
    const { lesson, onReveal } = this.props;
    const content = <Hints variant={lesson.variant} onReveal={onReveal} />;
    return { id: DrawerPane.HINTS.name, label: EN.drawer.hints, content };
  }
  private api(): DrawerTab {
    return { id: DrawerPane.API.name, label: EN.drawer.api, content: <PlayerApiPanel /> };
  }
}
