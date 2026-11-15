import { type ArenaEvent, EventKind } from "../../../core/contracts/event";
import type { DuelVerdict } from "../../../core/engine/match/duel";
import { DuelSide } from "../../../core/opponents/duel";
import type { Replay } from "../../../core/replay/record";
import { EventDescriber, type NameOf } from "../../../core/ui/text/events";
import { CombatantLanguages } from "../../../core/ui/text/languages";

export type CountedLine = readonly [line: string, count: number];

export class RejectedLines {
  private static readonly KINDS: ReadonlySet<string> = new Set([
    EventKind.MOVE_BLOCKED.name,
    EventKind.ATTACK_REJECTED.name,
    EventKind.ACTION_INVALID.name,
  ]);

  constructor(
    private readonly replay: Replay<DuelVerdict>,
    private readonly nameOf: NameOf,
  ) {}

  counted(): CountedLine[] {
    const counts = new Map<string, number>();
    for (const line of this.lines()) {
      counts.set(line, (counts.get(line) ?? 0) + 1);
    }
    return [...counts];
  }

  private lines(): string[] {
    const languages = new CombatantLanguages(this.replay.combatants);
    const describer = new EventDescriber(this.nameOf, languages);
    return this.rejectedEvents().map((event) => describer.line(event));
  }

  private rejectedEvents(): ArenaEvent[] {
    const { turns } = this.replay;
    const events = turns.flatMap((turn) => turn.events);
    return events.filter((event) => this.isRejected(event));
  }

  private isRejected(event: ArenaEvent): boolean {
    return event.actorId === DuelSide.PLAYER.id && RejectedLines.KINDS.has(event.kind);
  }
}
