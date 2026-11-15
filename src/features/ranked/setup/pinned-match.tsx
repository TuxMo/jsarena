import { useMemo } from "react";
import type { ApiClient } from "../../../app/api/client";
import { PublishedItems } from "../../../app/api/endpoints/published";
import { RemoteState } from "../../../app/remote/remote-state";
import { useRemote } from "../../../app/remote/use-remote";
import EN from "../../../core/ui/locale/en.json";
import { RankedApi } from "../duel/api";
import { Matchup } from "./matchup";
import type { OwnItem } from "./options";
export type PinnedMatchProps = {
  readonly client: ApiClient;
  readonly own: OwnItem;
  readonly opponentId: string;
};
export function PinnedMatch({ client, own, opponentId }: PinnedMatchProps) {
  const endpoint = useMemo(() => PublishedItems.API.bot(own.id), [own.id]);
  const loaded = useRemote(client, endpoint);
  const api = useMemo(() => new RankedApi(client), [client]);
  return (
    <RemoteState
      remote={loaded.remote()}
      retry={() => loaded.retry()}
      loadingText={EN.ranked.loadingStrategy}
    >
      {(bot) => <Matchup api={api} bot={bot} own={own} opponentId={opponentId} />}
    </RemoteState>
  );
}
