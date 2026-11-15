import { type ExpressionName, Expressions } from "../../core/appearance/expression";
import EN from "../../core/ui/locale/en.json";

export type ExpressionPickerProps = {
  readonly expression: ExpressionName;
  readonly onChoose: (expression: ExpressionName) => void;
};

export function ExpressionPicker({ expression, onChoose }: ExpressionPickerProps) {
  const options = Expressions.ALL.names();
  return (
    <label className="gallery-expression">
      {EN.gallery.expression}
      <select
        value={expression}
        onChange={({ target }) => onChoose(Expressions.ALL.named(target.value))}
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {EN.gallery.expressionOptions[option]}
          </option>
        ))}
      </select>
    </label>
  );
}
