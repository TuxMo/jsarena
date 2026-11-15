import { useState } from "react";
import { NoReplacement, type Replacement, ReplacementChoice } from "./replacement";
export function useReplacement(): ReplacementChoice {
  const [pending, change] = useState<Replacement>(NoReplacement.NONE);
  return new ReplacementChoice(pending, change);
}
