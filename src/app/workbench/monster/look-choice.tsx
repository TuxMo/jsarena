import { type ReactNode, useId } from "react";

export type LookChoiceProps = {
  readonly label: string;
  readonly value: string;
  readonly choices: readonly string[];
  readonly preview: (value: string) => ReactNode;
  readonly onChoose: (value: string) => void;
};
export function LookChoice({ label, value, choices, preview, onChoose }: LookChoiceProps) {
  const name = useId();
  return (
    <fieldset className="lab-choice">
      <legend>{label}</legend>
      <div className="look-options">
        {choices.map((choice) => (
          <label key={choice} className="look-option">
            <input
              type="radio"
              name={name}
              value={choice}
              checked={choice === value}
              onChange={() => onChoose(choice)}
              aria-label={`${label}: ${choice}`}
            />
            {preview(choice)}
            <span>{choice}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
