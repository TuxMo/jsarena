import { useState } from "react";
import { Loading } from "../../app/shell/loading";
import { NARROW_SCREEN_QUERY, useMediaQuery } from "../../app/shell/use-media-query";
import type { DraftController } from "../../app/use-draft";
import { EditorPanel } from "../../app/workbench/editor-panel";
import { RunControls } from "../../app/workbench/run-controls";
import { RunToggle } from "../../app/workbench/run-toggle";
import { shownDiagnostic } from "../../app/workbench/shown-diagnostic";
import { useRunnable } from "../../app/workbench/use-runnable";
import { GoalBar } from "../../app/workspace/goal-bar";
import { WorkspaceLayout } from "../../app/workspace/workspace-layout";
import type { Challenge } from "../../core/challenges/types";
import type { Diagnostic } from "../../core/contracts/decision";
import { DEFAULT_RULES } from "../../core/engine/match/setup";
import { PLAYER_ID } from "../../core/opponents/duel";
import { DEFAULT_OPPONENT, findOpponent, type Opponent } from "../../core/opponents/roster";
import { firstProblem } from "../../core/replay/problems";
import { EN } from "../../core/ui/locale/en";
import { uiText } from "../../core/ui/text";
import { BattleDrawer } from "./battle-drawer";
import { DuelStage } from "./duel-stage";
import { OpponentButton } from "./opponent-button";
import { OpponentPicker, type OpponentPickerProps } from "./opponent-picker";
import { StrategyTransfer } from "./strategy-transfer";
import { useBattleDraft } from "./use-battle-draft";
import { type Duel, useDuel } from "./use-duel";
import { type StrategyFile, useStrategyFile } from "./use-strategy-file";

const PIT_GOAL = uiText(EN.pit.goal, { rounds: DEFAULT_RULES.roundCap });

type ArenaProps = {
  readonly controller: DraftController;
  readonly fromLesson: Challenge | undefined;
};

type BattleBench = {
  readonly runnable: boolean;
  readonly file: StrategyFile;
  readonly diagnostic: Diagnostic | undefined;
};

type ControlsProps = {
  readonly controller: DraftController;
  readonly duel: Duel;
  readonly bench: BattleBench;
};

type ScreenProps = {
  readonly controller: DraftController;
  readonly duel: Duel;
  readonly choice: OpponentPickerProps;
};

export function BattlePage() {
  const { controller, fromLesson } = useBattleDraft();
  return controller === undefined ? (
    <Loading text={EN.workbench.loading} />
  ) : (
    <BattleArena controller={controller} fromLesson={fromLesson} />
  );
}

function BattleArena({ controller, fromLesson }: ArenaProps) {
  const [opponentId, setOpponentId] = useState(DEFAULT_OPPONENT.id);
  const duel = useDuel(findOpponent(opponentId) as Opponent, controller.draft);
  const choice = { selectedId: opponentId, onChoose: setOpponentId, disabled: duel.running };
  return (
    <article className="pit">
      {fromLesson !== undefined && (
        <p className="notice transfer">
          {uiText(EN.pit.transferred, { lesson: fromLesson.title })}
        </p>
      )}
      <BattleScreen controller={controller} duel={duel} choice={choice} />
    </article>
  );
}

function BattleScreen({ controller, duel, choice }: ScreenProps) {
  const narrow = useMediaQuery(NARROW_SCREEN_QUERY);
  const opponent = findOpponent(choice.selectedId) as Opponent;
  const bench = useBattleBench(controller, duel);
  return (
    <WorkspaceLayout
      goal={
        <GoalBar
          title={EN.pit.title}
          goal={PIT_GOAL}
          detail={EN.pit.intro}
          trailing={narrow ? <OpponentButton {...choice} /> : undefined}
        />
      }
      side={narrow ? undefined : <OpponentRoster {...choice} />}
      stage={<DuelStage replay={duel.replay} opponent={opponent} />}
      editor={
        <EditorPanel
          controller={controller}
          diagnostic={bench.diagnostic}
          transfer={<Transfer file={bench.file} />}
        />
      }
      controls={<BattleControls controller={controller} duel={duel} bench={bench} />}
      drawer={
        <BattleDrawer replay={duel.replay} opponent={opponent} diagnostic={bench.diagnostic} />
      }
    />
  );
}

function useBattleBench(controller: DraftController, duel: Duel): BattleBench {
  const { language } = controller.draft.strategy;
  const runnable = useRunnable(language);
  const file = useStrategyFile(controller);
  const problem = duel.replay && firstProblem(duel.replay, PLAYER_ID);
  return { runnable, file, diagnostic: shownDiagnostic(language, runnable, problem) };
}

function BattleControls({ controller, duel, bench }: ControlsProps) {
  const start = () => {
    bench.file.clearNotice();
    duel.start();
  };
  return (
    <RunControls
      controller={controller}
      status={bench.file.notice || duel.status}
      actions={
        <RunToggle
          running={duel.running}
          runnable={bench.runnable}
          label={EN.pit.run}
          onRun={start}
          onStop={duel.stop}
        />
      }
    />
  );
}

function OpponentRoster(choice: OpponentPickerProps) {
  return (
    <div className="card roster">
      <OpponentPicker {...choice} />
    </div>
  );
}

function Transfer({ file }: { readonly file: StrategyFile }) {
  return (
    <StrategyTransfer
      exportUrl={file.exportUrl}
      onExport={file.exportDraft}
      onImport={(chosen) => void file.importFile(chosen)}
    />
  );
}
