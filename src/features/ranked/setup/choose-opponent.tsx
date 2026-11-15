import type { ApiClient } from "../../../app/api/client";
import type { GalleryEntry } from "../../../app/api/endpoints/listings";
import EN from "../../../core/ui/locale/en.json";
import { BotSelect } from "./bot-select";
import { useChoice } from "./choice/use-choice";
import { OpponentOption, type OwnItem } from "./options";
import { PinnedMatch } from "./pinned-match";
export type ChooseOpponentProps = {
  readonly client: ApiClient;
  readonly own: OwnItem;
  readonly entries: readonly GalleryEntry[];
};
export function ChooseOpponent({ client, own, entries }: ChooseOpponentProps) {
  const choice = useChoice(entries);
  const selected = choice.selected();
  if (selected === undefined) {
    return <p>{EN.ranked.noOpponents}</p>;
  }
  return (
    <>
      <BotSelect
        label={EN.ranked.opponent}
        options={entries.map((entry) => new OpponentOption(entry).option())}
        value={selected.id}
        onChange={(id) => choice.choose(id)}
      />
      <PinnedMatch client={client} own={own} opponentId={selected.id} />
    </>
  );
}
