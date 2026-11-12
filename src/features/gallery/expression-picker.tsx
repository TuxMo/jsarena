import { EXPRESSIONS, type Expression } from "../../core/appearance/catalog";
import { EN } from "../../core/ui/locale/en";

export type ExpressionPickerProps = {
  readonly expression: Expression;
  readonly onChoose: (expression: Expression) => void;
};

export function ExpressionPicker({ expression, onChoose }: ExpressionPickerProps) {
  return (
    <label className="gallery-expression">
      {EN.gallery.expression}
      <select value={expression} onChange={(event) => onChoose(event.target.value as Expression)}>
        {EXPRESSIONS.map((option) => (
          <option key={option} value={option}>
            {EN.gallery.expressionOptions[option]}
          </option>
        ))}
      </select>
    </label>
  );
}
