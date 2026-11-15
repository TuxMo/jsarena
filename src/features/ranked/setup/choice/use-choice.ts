import { useState } from "react";
import { Choice, ChoiceControls, type Identified } from "./choice";

export function useChoice<Item extends Identified>(items: readonly Item[]): ChoiceControls<Item> {
  const [chosenId, choose] = useState<string | undefined>(undefined);
  return new ChoiceControls(new Choice(items, chosenId), choose);
}
