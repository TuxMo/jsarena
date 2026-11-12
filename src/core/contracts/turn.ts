import type { DecisionResult } from "./decision";
import type { ArenaEvent } from "./event";

export type TurnRecord = DecisionResult & {
  readonly round: number;
  readonly actorId: string;
  readonly events: readonly ArenaEvent[];
};
