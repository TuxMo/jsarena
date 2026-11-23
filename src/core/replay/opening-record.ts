import type { ArenaState } from "../contracts/state";
import type { Combatant } from "./record";

export type OpeningRecord = {
  readonly state: ArenaState;
  readonly combatants: readonly Combatant[];
};
