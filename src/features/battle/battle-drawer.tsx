import type { ReactNode } from "react";
import { RankedSection } from "../../app/online-actions/ranked-section";
import { PlayerApiPanel } from "../../app/workbench/player-api/player-api-panel";
import { Drawer, type DrawerTab } from "../../app/workspace/drawer";
import { DrawerPane } from "../../app/workspace/drawer-pane";
import { ProblemsPane } from "../../app/workspace/problems-pane";
import type { Diagnostic } from "../../core/contracts/decision";
import { Language } from "../../core/contracts/strategy";
import type { DuelVerdict } from "../../core/engine/match/duel";
import type { Opponent } from "../../core/opponents/roster";
import type { Replay } from "../../core/replay/record";
import EN from "../../core/ui/locale/en.json";
import { BattleResults } from "./battle-results";

export type BattleDrawerProps = {
  readonly replay: Replay<DuelVerdict> | undefined;
  readonly opponent: Opponent;
  readonly diagnostic: Diagnostic | undefined;
  readonly publish?: ReactNode;
};

export class BattleTabs {
  constructor(private readonly props: BattleDrawerProps) {}

  tabs(): DrawerTab[] {
    return [this.results(), this.problems(), this.api(), this.ranked()];
  }

  private results(): DrawerTab {
    const { replay, opponent } = this.props;
    const content = <BattleResults replay={replay} opponent={opponent} />;
    return { id: DrawerPane.RESULTS.name, label: EN.drawer.results, content };
  }

  private problems(): DrawerTab {
    const { diagnostic } = this.props;
    const content = <ProblemsPane diagnostic={diagnostic} language={Language.JAVASCRIPT.name} />;
    return { id: DrawerPane.PROBLEMS.name, label: EN.drawer.problems, content };
  }

  private api(): DrawerTab {
    return { id: DrawerPane.API.name, label: EN.drawer.api, content: <PlayerApiPanel /> };
  }

  private ranked(): DrawerTab {
    const content = (
      <>
        {this.props.publish}
        <RankedSection />
      </>
    );
    return { id: DrawerPane.RANKED.name, label: EN.drawer.ranked, content };
  }
}

export function BattleDrawer(props: BattleDrawerProps) {
  const { replay, diagnostic } = props;
  const tabs = new BattleTabs(props).tabs();
  return <Drawer tabs={tabs} problem={diagnostic !== undefined} results={replay} />;
}
