import { useCallback, useSyncExternalStore } from "react";
import type { MediaQuery } from "./media-query";

export function useMediaQuery(query: MediaQuery): boolean {
  const subscribe = useCallback((onChange: () => void) => query.subscribe(onChange), [query]);
  return useSyncExternalStore(subscribe, () => query.matches());
}
