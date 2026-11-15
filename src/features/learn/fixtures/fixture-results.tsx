import type { ChallengeRun, FixtureResult } from "../../../core/challenges/evaluate";
import EN from "../../../core/ui/locale/en.json";
import { Template } from "../../../core/ui/text/template";
import { FixtureLine } from "./fixture-line";

export type FixtureResultsProps = {
  readonly run: ChallengeRun;
  readonly selectedId: string | undefined;
  readonly onSelect: (fixtureId: string) => void;
};

export type ResultItemProps = {
  readonly result: FixtureResult;
  readonly selected: boolean;
  readonly onSelect: (fixtureId: string) => void;
};

export function FixtureResults({ run, selectedId, onSelect }: FixtureResultsProps) {
  const { results } = run;
  return (
    <div className="fixture-results">
      <h2>{EN.learn.results}</h2>
      <ul>
        {results.map((result) => (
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

export function ResultItem({ result, selected, onSelect }: ResultItemProps) {
  const { passed } = result.verdict;
  return (
    <li className={passed ? "passed" : "failed"}>
      <span className="badge">{passed ? EN.learn.passed : EN.learn.failed}</span>
      <span>{new FixtureLine(result).text()}</span>
      <button type="button" aria-pressed={selected} onClick={() => onSelect(result.fixtureId)}>
        {new Template(EN.learn.show).fill({ title: result.title })}
      </button>
    </li>
  );
}
