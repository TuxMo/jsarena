import { SelectMenu } from "../../../core/ui/select/select-menu";

export type BotOption = { readonly id: string; readonly label: string };

export type BotSelectProps = {
  readonly label: string;
  readonly options: readonly BotOption[];
  readonly value: string;
  readonly onChange: (id: string) => void;
};

export function BotSelect({ label, options, value, onChange }: BotSelectProps) {
  const choices = options.map((option) => ({ value: option.id, label: option.label }));
  return (
    <div className="field">
      <span>{label}</span>
      <SelectMenu label={label} value={value} options={choices} onChange={onChange} />
    </div>
  );
}
