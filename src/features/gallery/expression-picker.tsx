import { type ExpressionName, Expressions } from "../../core/appearance/expression";
import EN from "../../core/ui/locale/en.json";

export type ExpressionPickerProps = {
  readonly expression: ExpressionName;
  readonly onChoose: (expression: ExpressionName) => void;
};

export function ExpressionPicker({ expression, onChoose }: ExpressionPickerProps) {
  const names = Expressions.ALL.names();
  const options = names.map((value) => ({
    value,
    label: EN.gallery.expressionOptions[value],
  }));
  return (
    <div className="gallery-expression">
      <span>{EN.gallery.expression}</span>
      <SelectMenu
        label={EN.gallery.expression}
        value={expression}
        options={options}
        onChange={(value) => onChoose(Expressions.ALL.named(value))}
      />
    </div>
  );
}

import { SelectMenu } from "../../core/ui/select/select-menu";
