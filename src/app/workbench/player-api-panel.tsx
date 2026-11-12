import { useId } from "react";
import { BYTES_PER_KIBIBYTE, BYTES_PER_MEBIBYTE, DEFAULT_LIMITS } from "../../core/sandbox/limits";
import { EN } from "../../core/ui/locale/en";
import { uiText } from "../../core/ui/text";

const LOCALE = "en";

const LIMIT_VALUES = {
  sourceKiB: DEFAULT_LIMITS.sourceBytes / BYTES_PER_KIBIBYTE,
  milliseconds: DEFAULT_LIMITS.guestMilliseconds,
  memoryMiB: DEFAULT_LIMITS.memoryBytes / BYTES_PER_MEBIBYTE,
  resultCharacters: DEFAULT_LIMITS.resultBytes.toLocaleString(LOCALE),
};

const LIMIT_LINES = EN.playerApi.limitLines.map((line) => uiText(line, LIMIT_VALUES));

export function PlayerApiPanel() {
  const copy = EN.playerApi;
  return (
    <details className="player-api">
      <summary>{copy.title}</summary>
      <p>{copy.intro}</p>
      <ApiSection title={copy.receives} lines={copy.state} />
      <ApiSection title={copy.returns} lines={copy.actions} />
      <ApiSection title={copy.limits} lines={LIMIT_LINES} />
    </details>
  );
}

function ApiSection({
  title,
  lines,
}: {
  readonly title: string;
  readonly lines: readonly string[];
}) {
  const headingId = useId();
  return (
    <>
      <h3 id={headingId}>{title}</h3>
      <ul aria-labelledby={headingId}>
        {lines.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    </>
  );
}
