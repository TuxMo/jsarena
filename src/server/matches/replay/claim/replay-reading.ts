import { Outcome } from "../../../../core/rating/outcome";
import { CombatantRole } from "../../../../core/replay/record";
import type { SubmittedReplay } from "../shape/submitted-replay";

type Combatant = SubmittedReplay["combatants"][number];

export class ReplayReading {
  constructor(private readonly replay: SubmittedReplay) {}

  outcome(): Outcome | undefined {
    const player = this.only(CombatantRole.PLAYER.name);
    const opponent = this.only(CombatantRole.OPPONENT.name);
    const fought = player !== undefined && opponent !== undefined;
    return fought && player.actorId !== opponent.actorId
      ? this.outcomeAmong(player.actorId, opponent.actorId)
      : undefined;
  }

  private only(role: Combatant["role"]): Combatant | undefined {
    const { combatants } = this.replay;
    const inRole = combatants.filter((combatant) => combatant.role === role);
    return inRole.length === 1 ? inRole[0] : undefined;
  }

  private outcomeAmong(player: string, opponent: string): Outcome | undefined {
    const winner = this.winnerId();
    if (winner === undefined) {
      return Outcome.DRAW;
    }
    return this.decided(winner, player, opponent);
  }

  private decided(winner: string, player: string, opponent: string): Outcome | undefined {
    if (winner === player) {
      return Outcome.WIN;
    }
    return winner === opponent ? Outcome.LOSS : undefined;
  }

  private winnerId(): string | undefined {
    const { verdict } = this.replay;
    return "winnerId" in verdict ? verdict.winnerId : undefined;
  }
}
