import { type RefObject, useEffect } from "react";
import { FocusReturn } from "./focus-return";

export function useFocusReturn(target: RefObject<HTMLButtonElement | null>): void {
  useEffect(() => new FocusReturn(target).begin(), [target]);
}
