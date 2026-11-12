import { useState } from "react";
import type { LessonVariant } from "../../core/challenges/types";
import { EN } from "../../core/ui/locale/en";

export type HintsProps = { readonly variant: LessonVariant; readonly onReveal: () => void };

export function Hints({ variant, onReveal }: HintsProps) {
  const [shown, setShown] = useState(0);
  const exhausted = shown >= variant.hints.length;
  return (
    <section className="hints" aria-label={EN.learn.hints}>
      <ShownHints hints={variant.hints.slice(0, shown)} />
      <button type="button" onClick={exhausted ? onReveal : () => setShown(shown + 1)}>
        {exhausted ? EN.learn.revealSolution : EN.learn.hint}
      </button>
    </section>
  );
}

function ShownHints({ hints }: { readonly hints: readonly string[] }) {
  return (
    <ol aria-live="polite">
      {hints.map((hint) => (
        <li key={hint}>{hint}</li>
      ))}
    </ol>
  );
}
