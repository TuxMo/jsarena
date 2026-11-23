export type LabChoiceProps = {
  readonly label: string;
  readonly value: string;
  readonly choices: readonly string[];
  readonly onChoose: (value: string) => void;
};
export function LabChoice({ label, value, choices, onChoose }: LabChoiceProps) {
  const choose = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const select = event.currentTarget;
    onChoose(select.value);
  };
  return (
    <label className="lab-choice">
      <span>{label}</span>
      <select value={value} onChange={choose}>
        {choices.map((choice) => (
          <option key={choice}>{choice}</option>
        ))}
      </select>
    </label>
  );
}
