import { BotDescriptionLength } from "../../../../core/identity/bot-description";
import EN from "../../../../core/ui/locale/en.json";

export type DescriptionFieldProps = {
  readonly description: string;
  readonly onChange: (description: string) => void;
};

export function DescriptionField({ description, onChange }: DescriptionFieldProps) {
  return (
    <label>
      {EN.published.publishDescription}
      <textarea
        value={description}
        maxLength={BotDescriptionLength.STANDARD.characters()}
        aria-label={EN.published.publishDescription}
        aria-describedby="publish-description-help"
        onChange={({ target }) => onChange(target.value)}
      />
      <small id="publish-description-help">{EN.published.publishDescriptionHelp}</small>
    </label>
  );
}
