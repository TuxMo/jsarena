import type { ReactNode } from "react";
import { DuelSide } from "../../core/opponents/duel";
import EN from "../../core/ui/locale/en.json";
import { Template } from "../../core/ui/text/template";
import { DuelVerdictText } from "../../core/ui/text/verdicts";
import type { ChallengeOutcome, Played } from "./duel/outcome";
import { RankedNames } from "./ranked-names";
import { RatingChange } from "./rating-change";

export type RatingChangeLineProps = { readonly change: number };

export type ResultSectionProps = { readonly replay: Played; readonly children?: ReactNode };

export function RatingChangeLine({ change }: RatingChangeLineProps) {
  const signed = new RatingChange(change).text();
  return <p>{new Template(EN.ranked.ratingChange).fill({ change: signed })}</p>;
}

export function ResultSection({ replay, children }: ResultSectionProps) {
  const names = new RankedNames(DuelSide.PLAYER.id);
  const verdict = new DuelVerdictText(replay.verdict, (actorId) => names.nameOf(actorId));
  return (
    <section aria-label={EN.ranked.resultHeading}>
      <p>{verdict.forSide(DuelSide.PLAYER.id)}</p>
      {children}
    </section>
  );
}

export function RankedResult({ outcome }: { readonly outcome: ChallengeOutcome }) {
  return (
    <>
      {outcome.show({
        refused: () => null,
        recorded: (replay, result) => (
          <ResultSection replay={replay}>
            <RatingChangeLine change={result.challengerDelta} />
          </ResultSection>
        ),
        local: (replay) => <ResultSection replay={replay} />,
      })}
    </>
  );
}
