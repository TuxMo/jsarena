import type { DraftControls } from "../../app/draft/draft-controls";
import type { Challenge } from "../../core/challenges/types";
import EN from "../../core/ui/locale/en.json";
import { Template } from "../../core/ui/text/template";
import { BattleScreen, type BattleScreenProps } from "./battle-screen";
import { useDuel } from "./duel/use-duel";
import { useOpponentChoice } from "./opponent/use-opponent-choice";

export type BattleArenaProps = {
  readonly controller: DraftControls;
  readonly fromLesson: Challenge | undefined;
};

export function BattleArena({ controller, fromLesson }: BattleArenaProps) {
  const opponents = useOpponentChoice();
  return (
    <article className="pit">
      <TransferNotice lesson={fromLesson} />
      <DuelBattle key={opponents.selectedId()} controller={controller} opponents={opponents} />
    </article>
  );
}

export function DuelBattle({ controller, opponents }: Omit<BattleScreenProps, "duel">) {
  const duel = useDuel(opponents.selected(), controller.draft());
  return <BattleScreen controller={controller} duel={duel} opponents={opponents} />;
}

export function TransferNotice({ lesson }: { readonly lesson: Challenge | undefined }) {
  return lesson === undefined ? null : (
    <p className="notice transfer">
      {new Template(EN.pit.transferred).fill({ lesson: lesson.title })}
    </p>
  );
}
