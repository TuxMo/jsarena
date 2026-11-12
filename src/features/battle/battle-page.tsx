import { useState } from "react";
import { Loading } from "../../app/shell/loading";
import type { DraftController } from "../../app/use-draft";
import { PanelLayout } from "../../app/workbench/panel-layout";
import { useRunnable } from "../../app/workbench/use-runnable";
import { Workbench } from "../../app/workbench/workbench";
import type { Challenge } from "../../core/challenges/types";
import { PLAYER_ID } from "../../core/opponents/duel";
import { DEFAULT_OPPONENT, findOpponent, type Opponent } from "../../core/opponents/roster";
import { firstProblem } from "../../core/replay/problems";
import { EN } from "../../core/ui/locale/en";
import { PageHeader } from "../../core/ui/page-header";
import { uiText } from "../../core/ui/text";
import { BattleActions } from "./battle-actions";
import { DuelStage } from "./duel-stage";
import { OpponentPicker } from "./opponent-picker";
import { StrategyTransfer } from "./strategy-transfer";
import { useBattleDraft } from "./use-battle-draft";
import { type Duel, useDuel } from "./use-duel";
import { type StrategyFile, useStrategyFile } from "./use-strategy-file";

type ArenaProps = {
  readonly controller: DraftController;
  readonly fromLesson: Challenge | undefined;
};

type BenchProps = {
  readonly controller: DraftController;
  readonly duel: Duel;
  readonly file: StrategyFile;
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
  const opponent = findOpponent(opponentId) as Opponent;
  const duel = useDuel(opponent, controller.draft);
  const file = useStrategyFile(controller);
  return (
    <article className="pit">
      <PageHeader title={EN.pit.title} concept={EN.pit.intro} />
      {fromLesson !== undefined && (
        <p className="notice transfer">
          {uiText(EN.pit.transferred, { lesson: fromLesson.title })}
        </p>
      )}
      <PanelLayout
        results={duel.replay}
        stage={<DuelStage replay={duel.replay} opponent={opponent} />}
        work={
          <section className="work">
            <OpponentPicker
              selectedId={opponentId}
              onChoose={setOpponentId}
              disabled={duel.running}
            />
            <BattleBench controller={controller} duel={duel} file={file} />
          </section>
        }
      />
    </article>
  );
}

function BattleBench({ controller, duel, file }: BenchProps) {
  const runnable = useRunnable(controller.draft.strategy.language);
  const start = () => {
    file.clearNotice();
    duel.start();
  };
  const transfer = (
    <StrategyTransfer
      exportUrl={file.exportUrl}
      onExport={file.exportDraft}
      onImport={(chosen) => void file.importFile(chosen)}
    />
  );
  return (
    <Workbench
      controller={controller}
      diagnostic={duel.replay && firstProblem(duel.replay, PLAYER_ID)}
      runnable={runnable}
      status={file.notice || duel.status}
      actions={
        <BattleActions
          running={duel.running}
          runnable={runnable}
          onRun={start}
          onStop={duel.stop}
          transfer={transfer}
        />
      }
    />
  );
}
