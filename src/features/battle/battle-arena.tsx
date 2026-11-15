import type { DraftControls } from "../../app/draft/draft-controls";
import type { Challenge } from "../../core/challenges/types";
import EN from "../../core/ui/locale/en.json";
import { Template } from "../../core/ui/text/template";
import { BattleScreen } from "./battle-screen";
import { useDuel } from "./duel/use-duel";
import { useOpponentChoice } from "./opponent/use-opponent-choice";

export type BattleArenaProps = {
  readonly controller: DraftControls;
  readonly fromLesson: Challenge | undefined;
};

export function BattleArena({ controller, fromLesson }: BattleArenaProps) {
  const opponents = useOpponentChoice();
  const duel = useDuel(opponents.selected(), controller.draft());
  return (
    <article className="pit">
      <TransferNotice lesson={fromLesson} />
      <BattleScreen controller={controller} duel={duel} opponents={opponents} />
    </article>
  );
}

export function TransferNotice({ lesson }: { readonly lesson: Challenge | undefined }) {
  return lesson === undefined ? null : (
    <p className="notice transfer">
      {new Template(EN.pit.transferred).fill({ lesson: lesson.title })}
    </p>
  );
}
