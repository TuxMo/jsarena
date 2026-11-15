import { useId } from "react";

export type BotOption = { readonly id: string; readonly label: string };

export type BotSelectProps = {
  readonly label: string;
  readonly options: readonly BotOption[];
  readonly value: string;
  readonly onChange: (id: string) => void;
};

export function BotSelect({ label, options, value, onChange }: BotSelectProps) {
  const fieldId = useId();
  return (
    <div className="field">
      <label htmlFor={fieldId}>{label}</label>
      <select id={fieldId} value={value} onChange={({ target }) => onChange(target.value)}>
        {options.map((option) => (
          <option key={option.id} value={option.id}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}
