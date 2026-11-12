import type { ActorState, ArenaState, Coordinates, RuleSettings } from "@src/core/contracts/state";

export const SPEC_RULES: RuleSettings = {
  startingHealth: 10,
  attackDamage: 2,
  trapDamage: 1,
  roundCap: 5,
};

export function specActor(
  id: string,
  position: Coordinates,
  overrides: Partial<ActorState> = {},
): ActorState {
  return { id, team: id, position, health: 10, status: "active", ...overrides };
}

export function specArena(rows: readonly string[], actors: readonly ActorState[]): ArenaState {
  return {
    round: 1,
    board: { rows },
    actors,
    order: actors.map((actor) => actor.id),
    rules: SPEC_RULES,
  };
}
