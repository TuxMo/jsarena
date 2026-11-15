import { useState } from "react";
import { type DrawerChoice, DrawerSituation, DrawerTabs, UnmadeChoice } from "./drawer-choice";

export function useDrawerTab(problem: boolean, results: unknown): DrawerTabs {
  const [choice, setChoice] = useState<DrawerChoice>(UnmadeChoice.START);
  const resolved = choice.resolvedFor(new DrawerSituation(problem, results));
  return new DrawerTabs(resolved, setChoice);
}
