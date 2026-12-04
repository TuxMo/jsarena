import type { DraftControls } from "../../app/draft/draft-controls";
import { PublishAction } from "../../app/online-actions/publish-action";
import { MediaQuery } from "../../app/shell/media/media-query";
import { useMediaQuery } from "../../app/shell/media/use-media-query";
import { useDiagnosis } from "../../app/workbench/diagnostic/use-diagnosis";
import { EditorPanel } from "../../app/workbench/editor-panel";
import { MonsterAvatar } from "../../app/workbench/monster/monster-avatar";
import { GoalBar } from "../../app/workspace/goal-bar";
import { WorkspaceLayout } from "../../app/workspace/workspace-layout";
import EN from "../../core/ui/locale/en.json";
import { BattleLaunch, BattleStatus, BattleTransfer } from "./battle-controls";
import { BattleDrawer } from "./battle-drawer";
import type { Duel } from "./duel/duel";
import { DuelStage } from "./duel/duel-stage";
import type { OpponentControls } from "./opponent/opponent-choice";
import { OpponentRoster } from "./opponent/opponent-picker";
import { ResponsiveOpponent } from "./opponent/responsive-opponent";
import { PitGoal } from "./pit-goal";
import { useNoticeSlot } from "./strategy-file/use-strategy-file";

export type BattleScreenProps = {
  readonly controller: DraftControls;
  readonly duel: Duel;
  readonly opponents: OpponentControls;
};

export function BattleScreen({ controller, duel, opponents }: BattleScreenProps) {
  const narrow = useMediaQuery(MediaQuery.WORKSPACE_NARROW);
  const notices = useNoticeSlot();
  const diagnosis = useDiagnosis(controller, duel.problem());
  const choice = opponents.picker(duel.isRunning());
  return (
    <>
      <BattleStatus duel={duel} notices={notices} />
      <WorkspaceLayout
        goal={
          <GoalBar
            title={EN.pit.title}
            goal={PitGoal.DEFAULT.text()}
            trailing={narrow ? <ResponsiveOpponent choice={choice} /> : undefined}
          />
        }
        side={narrow ? undefined : <OpponentRoster {...choice} />}
        stage={
          <DuelStage
            replay={duel.replay()}
            opponent={opponents.selected()}
            draft={controller.draft()}
            launch={new BattleLaunch({ duel, notices, runnable: diagnosis.isRunnable() }).value()}
          />
        }
        stageToolbar={<MonsterAvatar controller={controller} />}
        editor={
          <EditorPanel
            controller={controller}
            diagnostic={diagnosis.diagnostic()}
            transfer={<BattleTransfer controller={controller} notices={notices} />}
          />
        }
        guidance={<p>{EN.pit.intro}</p>}
        drawer={
          <BattleDrawer
            replay={duel.replay()}
            opponent={opponents.selected()}
            diagnostic={diagnosis.diagnostic()}
            publish={<PublishAction draft={controller.draft()} />}
          />
        }
      />
    </>
  );
}
