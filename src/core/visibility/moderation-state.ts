import { Vocabulary, VocabularyTerm } from "../vocabulary/terms";
import { Moderation, type ModerationName } from "./facts";

export class TakedownAction<Name extends string = string> extends VocabularyTerm<Name> {
  static readonly TAKEDOWN = new TakedownAction("takedown");
  static readonly RESTORE = new TakedownAction("restore");
}
export type TakedownActionName =
  | typeof TakedownAction.TAKEDOWN.name
  | typeof TakedownAction.RESTORE.name;
export class TakedownActions extends Vocabulary<TakedownAction<TakedownActionName>> {
  static readonly ALL = new TakedownActions([TakedownAction.TAKEDOWN, TakedownAction.RESTORE]);
}
export type ModerationColumns = {
  readonly moderation: ModerationName;
  readonly moderationReason: string | null;
};

export abstract class ModerationState {
  abstract label(): ModerationName;
  abstract report(): ModerationState;
  abstract persisted(): ModerationColumns;

  takeDown(reason: string): ModerationState {
    return new TakenDown(reason);
  }

  restore(): ModerationState {
    return new Visible();
  }
}

class Visible extends ModerationState {
  private static readonly REPORTED_REASON = "reported";

  label(): ModerationName {
    return Moderation.VISIBLE.name;
  }

  report(): ModerationState {
    return new Hidden(Visible.REPORTED_REASON);
  }

  persisted(): ModerationColumns {
    return { moderation: Moderation.VISIBLE.name, moderationReason: null };
  }
}

abstract class Withheld extends ModerationState {
  constructor(private readonly reason: string | null) {
    super();
  }
  report(): ModerationState {
    return this;
  }
  persisted(): ModerationColumns {
    return { moderation: this.label(), moderationReason: this.reason };
  }
}
class Hidden extends Withheld {
  label(): ModerationName {
    return Moderation.HIDDEN.name;
  }
}
class TakenDown extends Withheld {
  label(): ModerationName {
    return Moderation.TAKEN_DOWN.name;
  }
}
export class StoredModeration {
  private static readonly UNKNOWN_MESSAGE = "Stored moderation label is not known.";
  constructor(
    private readonly label: ModerationName,
    private readonly reason: string | null,
  ) {}
  static visible(): StoredModeration {
    return new StoredModeration(Moderation.VISIBLE.name, null);
  }
  state(): ModerationState {
    const candidates = [new Visible(), new Hidden(this.reason), new TakenDown(this.reason)];
    const match = candidates.find((state) => state.label() === this.label);
    if (match === undefined) {
      throw new RangeError(StoredModeration.UNKNOWN_MESSAGE);
    }
    return match;
  }
}
