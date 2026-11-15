import { type ArenaEvent, EventKind } from "../../contracts/event";
import EN from "../locale/en.json";
import { DiagnosticDescriber } from "./diagnostics";
import type { NameOf } from "./events";
import type { LanguageOf } from "./languages";
import { Template } from "./template";

type EventOf<Kind extends ArenaEvent["kind"]> = Extract<ArenaEvent, { kind: Kind }>;

export interface EventLine {
  readonly kind: ArenaEvent["kind"];
  text(event: ArenaEvent, names: NameOf, languages: LanguageOf): string;
}

export class MovedLine implements EventLine {
  readonly kind = EventKind.MOVED.name;

  text(event: EventOf<"moved">, names: NameOf): string {
    const { x, y } = event.to;
    const actor = names(event.actorId);
    return new Template(EN.events.moved).fill({ actor, direction: event.direction, x, y });
  }
}

export class MoveBlockedLine implements EventLine {
  readonly kind = EventKind.MOVE_BLOCKED.name;

  text(event: EventOf<"move-blocked">, names: NameOf): string {
    const { x, y } = event.cell;
    const reason = EN.blockReasons[event.reason];
    const actor = names(event.actorId);
    return new Template(EN.events.moveBlocked).fill({
      actor,
      direction: event.direction,
      reason,
      x,
      y,
    });
  }
}

export class TrapTriggeredLine implements EventLine {
  readonly kind = EventKind.TRAP_TRIGGERED.name;

  text(event: EventOf<"trap-triggered">, names: NameOf): string {
    const { x, y } = event.cell;
    const { damage, health } = event;
    const actor = names(event.actorId);
    return new Template(EN.events.trapTriggered).fill({ actor, x, y, damage, health });
  }
}

export class AttackedLine implements EventLine {
  readonly kind = EventKind.ATTACKED.name;

  text(event: EventOf<"attacked">, names: NameOf): string {
    const { damage, health } = event;
    const actor = names(event.actorId);
    const target = names(event.targetId);
    return new Template(EN.events.attacked).fill({ actor, target, damage, health });
  }
}

export class AttackRejectedLine implements EventLine {
  readonly kind = EventKind.ATTACK_REJECTED.name;

  text(event: EventOf<"attack-rejected">, names: NameOf): string {
    const reason = EN.rejectionReasons[event.reason];
    const actor = names(event.actorId);
    const target = names(event.targetId);
    return new Template(EN.events.attackRejected).fill({ actor, target, reason });
  }
}

export class DefeatedLine implements EventLine {
  readonly kind = EventKind.DEFEATED.name;

  text(event: EventOf<"defeated">, names: NameOf): string {
    return new Template(EN.events.defeated).fill({ actor: names(event.actorId) });
  }
}

export class WaitedLine implements EventLine {
  readonly kind = EventKind.WAITED.name;

  text(event: EventOf<"waited">, names: NameOf): string {
    return new Template(EN.events.waited).fill({ actor: names(event.actorId) });
  }
}

export class ActionInvalidLine implements EventLine {
  readonly kind = EventKind.ACTION_INVALID.name;

  text(event: EventOf<"action-invalid">, names: NameOf, languages: LanguageOf): string {
    const describer = new DiagnosticDescriber(languages.of(event.actorId));
    const { recovery } = describer.describe(event.diagnostic);
    return new Template(EN.events.actionInvalid).fill({
      actor: names(event.actorId),
      problem: recovery,
    });
  }
}

export class FaultedLine implements EventLine {
  readonly kind = EventKind.FAULTED.name;

  text(event: EventOf<"faulted">, names: NameOf, languages: LanguageOf): string {
    const describer = new DiagnosticDescriber(languages.of(event.actorId));
    const { title } = describer.describe(event.diagnostic);
    return new Template(EN.events.faulted).fill({ actor: names(event.actorId), title });
  }
}
