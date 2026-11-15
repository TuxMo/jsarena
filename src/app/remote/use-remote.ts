import { useCallback, useEffect, useState } from "react";
import type { ApiClient } from "../api/client";
import type { Endpoint } from "../api/endpoint";
import { useLatest } from "./latest";
import { LoadedRemote } from "./loaded-remote";
import { Pending, type Remote } from "./remote";
import { RemoteLoading } from "./remote-loading";

export function useRemote<Value>(
  client: ApiClient,
  endpoint: Endpoint<Value>,
): LoadedRemote<Value> {
  const [remote, setRemote] = useState<Remote<Value>>(Pending.WAITING);
  const latest = useLatest();
  const load = useCallback(
    () => new RemoteLoading(client, endpoint).start(latest, setRemote),
    [client, endpoint, latest],
  );
  useEffect(load, [load]);
  return new LoadedRemote(remote, load);
}
