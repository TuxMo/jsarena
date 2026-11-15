import type { ArenaEvent } from "../../contracts/event";
import {
  ActionInvalidLine,
  AttackedLine,
  AttackRejectedLine,
  DefeatedLine,
  type EventLine,
  FaultedLine,
  MoveBlockedLine,
  MovedLine,
  TrapTriggeredLine,
  WaitedLine,
} from "./event-lines";
import { CombatantLanguages, type LanguageOf } from "./languages";

export type NameOf = (actorId: string) => string;

export class EventLines {
  static readonly ALL = new EventLines([
    new MovedLine(),
    new MoveBlockedLine(),
    new TrapTriggeredLine(),
    new AttackedLine(),
    new AttackRejectedLine(),
    new DefeatedLine(),
    new WaitedLine(),
    new ActionInvalidLine(),
    new FaultedLine(),
  ]);

  private constructor(private readonly lines: readonly EventLine[]) {}

  require(kind: ArenaEvent["kind"]): EventLine {
    return this.lines.find((line) => line.kind === kind) as EventLine;
  }
}

export class EventDescriber {
  constructor(
    private readonly names: NameOf,
    private readonly languages: LanguageOf = CombatantLanguages.NONE,
  ) {}

  line(event: ArenaEvent): string {
    const line = EventLines.ALL.require(event.kind);
    return line.text(event, this.names, this.languages);
  }
}
