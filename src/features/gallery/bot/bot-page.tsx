import { useMemo } from "react";
import "../styles.css";
import type { ApiClient } from "../../../app/api/client";
import { PublishedItems } from "../../../app/api/endpoints/published";
import { useRemote } from "../../../app/remote/use-remote";
import { Loading } from "../../../app/shell/loading";
import EN from "../../../core/ui/locale/en.json";
import { BotDetails } from "./bot-details";
import { FailedBot } from "./failed-bot";

export type BotPageProps = { readonly client: ApiClient; readonly itemId: string };

export function BotPage({ client, itemId }: BotPageProps) {
  const endpoint = useMemo(() => PublishedItems.API.bot(itemId), [itemId]);
  const loaded = useRemote(client, endpoint);
  const remote = loaded.remote();
  return (
    <>
      {remote.show({
        loading: () => <Loading text={EN.published.botLoading} />,
        failed: (failure) => <FailedBot failure={failure} onRetry={() => loaded.retry()} />,
        ready: (bot) => <BotDetails client={client} bot={bot} onChanged={() => loaded.retry()} />,
      })}
    </>
  );
}
