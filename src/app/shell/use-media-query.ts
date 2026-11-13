import { useCallback, useSyncExternalStore } from "react";

export const NARROW_SCREEN_QUERY = "(max-width: 960px)";

export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback((onChange: () => void) => listen(query, onChange), [query]);
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches);
}

function listen(query: string, onChange: () => void): () => void {
  const media = window.matchMedia(query);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}
