import { useMemo } from "react";
import { PlayerApiPanel } from "../../app/workbench/player-api-panel";
import { Drawer } from "../../app/workspace/drawer";
import { ProblemsPane } from "../../app/workspace/problems-pane";
import { DRAWER_TABS } from "../../app/workspace/use-drawer-tab";
import type { Diagnostic } from "../../core/contracts/decision";
import { DEFAULT_LANGUAGE } from "../../core/contracts/strategy";
import type { DuelVerdict } from "../../core/engine/match/duel";
import type { Opponent } from "../../core/opponents/roster";
import type { Replay } from "../../core/replay/record";
import { EN } from "../../core/ui/locale/en";
import { DuelSummary } from "./duel-summary";
import { duelNameOf } from "./use-duel";

export type BattleDrawerProps = {
  readonly replay: Replay<DuelVerdict> | undefined;
  readonly opponent: Opponent;
  readonly diagnostic: Diagnostic | undefined;
};

type ResultsPaneProps = Pick<BattleDrawerProps, "replay" | "opponent">;

export function BattleDrawer({ replay, opponent, diagnostic }: BattleDrawerProps) {
  const tabs = [
    {
      id: DRAWER_TABS.results,
      label: EN.drawer.results,
      content: <ResultsPane replay={replay} opponent={opponent} />,
    },
    {
      id: DRAWER_TABS.problems,
      label: EN.drawer.problems,
      content: <ProblemsPane diagnostic={diagnostic} language={DEFAULT_LANGUAGE} />,
    },
    { id: DRAWER_TABS.api, label: EN.drawer.api, content: <PlayerApiPanel /> },
  ];
  return <Drawer tabs={tabs} problem={diagnostic !== undefined} results={replay} />;
}

function ResultsPane({ replay, opponent }: ResultsPaneProps) {
  const nameOf = useMemo(() => duelNameOf(opponent), [opponent]);
  return replay === undefined ? (
    <p>{EN.drawer.noResults}</p>
  ) : (
    <DuelSummary replay={replay} nameOf={nameOf} />
  );
}
