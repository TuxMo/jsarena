import { useMemo } from "react";
import type { ApiClient } from "../../../app/api/client";
import { PublishedItems } from "../../../app/api/endpoints/published";
import { RemoteState } from "../../../app/remote/remote-state";
import { useRemote } from "../../../app/remote/use-remote";
import EN from "../../../core/ui/locale/en.json";
import { ChooseOwn } from "./choose-own";

export type RankedSetupProps = {
  readonly client: ApiClient;
  readonly handle: string | undefined;
};
export function RankedSetup({ client, handle }: RankedSetupProps) {
  const endpoint = useMemo(() => PublishedItems.API.own(), []);
  const own = useRemote(client, endpoint);
  return (
    <RemoteState
      remote={own.remote()}
      retry={() => own.retry()}
      loadingText={EN.ranked.loadingBots}
    >
      {(value) => <ChooseOwn client={client} handle={handle} items={value.items} />}
    </RemoteState>
  );
}
