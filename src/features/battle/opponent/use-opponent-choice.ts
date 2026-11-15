import { useState } from "react";
import { Opponents } from "../../../core/opponents/roster";
import { OpponentControls } from "./opponent-choice";
export function useOpponentChoice(): OpponentControls {
  const [opponent, change] = useState(Opponents.ROSTER.default());
  return new OpponentControls(opponent, change);
}
