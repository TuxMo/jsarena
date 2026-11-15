import { type RefObject, useEffect, useRef } from "react";
import { NavigationFocus } from "./navigation-focus";

export function useNavigationFocus(main: RefObject<HTMLElement | null>, pathname: string): void {
  const shown = useRef(pathname);
  useEffect(() => new NavigationFocus(main, shown).arrive(pathname), [main, pathname]);
}
