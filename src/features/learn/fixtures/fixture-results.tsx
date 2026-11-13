import type { ChallengeRun, FixtureResult } from "../../../core/challenges/evaluate";
import { EN } from "../../../core/ui/locale/en";
import { describeChallengeVerdict, uiText } from "../../../core/ui/text";

export type FixtureResultsProps = {
  readonly run: ChallengeRun;
  readonly selectedId: string | undefined;
  readonly onSelect: (fixtureId: string) => void;
};

type ResultItemProps = {
  readonly result: FixtureResult;
  readonly selected: boolean;
  readonly onSelect: (fixtureId: string) => void;
};

export function fixtureLine(result: FixtureResult): string {
  return uiText(EN.learn.fixtureLine, {
    title: result.title,
    reason: describeChallengeVerdict(result.verdict),
  });
}

export function FixtureResults({ run, selectedId, onSelect }: FixtureResultsProps) {
  return (
    <div className="fixture-results">
      <h2>{EN.learn.results}</h2>
      <ul>
        {run.results.map((result) => (
          <ResultItem
            key={result.fixtureId}
            result={result}
            selected={result.fixtureId === selectedId}
            onSelect={onSelect}
          />
        ))}
      </ul>
    </div>
  );
}

function ResultItem({ result, selected, onSelect }: ResultItemProps) {
  const { passed } = result.verdict;
  return (
    <li className={passed ? "passed" : "failed"}>
      <span className="badge">{passed ? EN.learn.passed : EN.learn.failed}</span>
      <span>{fixtureLine(result)}</span>
      <button type="button" aria-pressed={selected} onClick={() => onSelect(result.fixtureId)}>
        {uiText(EN.learn.show, { title: result.title })}
      </button>
    </li>
  );
}
