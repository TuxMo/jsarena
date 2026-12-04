import { useState } from "react";
import type { LessonVariant } from "../../../core/challenges/types";
import EN from "../../../core/ui/locale/en.json";
import { HintReveal } from "./hint-reveal";
export type HintsProps = { readonly variant: LessonVariant; readonly onReveal: () => void };
export function Hints({ variant, onReveal }: HintsProps) {
  const [reveal, change] = useState(HintReveal.NONE);
  const { hints } = variant;
  const exhausted = reveal.isExhausted(hints);
  return (
    <section className="hints" aria-label={EN.learn.hints}>
      <ShownHints hints={reveal.visible(hints)} />
      <button
        type="button"
        className="hint-action"
        onClick={exhausted ? onReveal : () => change(reveal.next())}
      >
        {exhausted ? EN.learn.revealSolution : EN.learn.hint}
      </button>
    </section>
  );
}
export function ShownHints({ hints }: { readonly hints: readonly string[] }) {
  return (
    <ol aria-live="polite">
      {hints.map((hint) => (
        <li key={hint}>{hint}</li>
      ))}
    </ol>
  );
}
