import type { ApiClient } from "../../../app/api/client";
import EN from "../../../core/ui/locale/en.json";
import { BotSelect } from "./bot-select";
import { useChoice } from "./choice/use-choice";
import { Opponents } from "./opponents";
import { type OwnItem, OwnOption } from "./options";
export type ChooseOwnProps = {
  readonly client: ApiClient;
  readonly handle: string | undefined;
  readonly items: readonly OwnItem[];
};
export function ChooseOwn({ client, handle, items }: ChooseOwnProps) {
  const choice = useChoice(items);
  const selected = choice.selected();
  if (selected === undefined) {
    return <p>{EN.ranked.publishFirst}</p>;
  }
  return (
    <>
      <BotSelect
        label={EN.ranked.yourMonster}
        options={items.map((item) => new OwnOption(item).option())}
        value={selected.id}
        onChange={(id) => choice.choose(id)}
      />
      <Opponents client={client} handle={handle} own={selected} />
    </>
  );
}
