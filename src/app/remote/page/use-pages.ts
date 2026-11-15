import { useCallback, useEffect, useState } from "react";
import type { ApiClient } from "../../api/client";
import { useLatest } from "../latest";
import { PageLoader, type PageSource } from "./page-loader";
import { PageState } from "./page-state";
import { Paged } from "./paged";

export function usePages<Raw, Item>(
  client: ApiClient,
  source: PageSource<Raw, Item>,
): Paged<Raw, Item> {
  const [state, setState] = useState(() => PageState.first<Raw, Item>());
  const latest = useLatest();
  const request = useCallback(
    (cursor: string | undefined) => new PageLoader(client, source).load(latest, cursor, setState),
    [client, source, latest],
  );
  useEffect(
    () => new PageLoader(client, source).load(latest, undefined, setState),
    [client, source, latest],
  );
  return new Paged(state, request);
}
