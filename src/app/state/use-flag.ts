import { useState } from "react";
import { Flag, FlagControls } from "./flag";
export function useFlag(): FlagControls {
  const [flag, change] = useState(Flag.LOWERED);
  return new FlagControls(flag, change);
}
