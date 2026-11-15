import type { BotPage } from "../../../app/api/endpoints/published";
import EN from "../../../core/ui/locale/en.json";
import type { RankedApi } from "../duel/api";
import { RankedPanel } from "../ranked-panel";
import type { OwnItem } from "./options";
import { RankedPairing } from "./pairing";

export type MatchupProps = {
  readonly api: RankedApi;
  readonly bot: BotPage;
  readonly own: OwnItem;
  readonly opponentId: string;
};

export function Matchup({ api, bot, own, opponentId }: MatchupProps) {
  const key = `${own.id}:${opponentId}`;
  const pairing = new RankedPairing(bot, own);
  const shown = pairing.show(opponentId, {
    ready: (attempt) => <RankedPanel key={key} api={api} attempt={attempt} />,
    withheld: () => <p>{EN.ranked.notPublic}</p>,
  });
  return <>{shown}</>;
}
