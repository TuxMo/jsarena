import EN from "../../../core/ui/locale/frame.en.json";

export type HandleViews<Result> = {
  readonly checking: () => Result;
  readonly unclaimed: () => Result;
  readonly claimed: (handle: string) => Result;
};

export abstract class HandleStanding {
  abstract show<Result>(views: HandleViews<Result>): Result;
  abstract label(): string;
  abstract isClaimed(): boolean;

  handleOrNone(): string | undefined {
    return undefined;
  }
  learn(handle: string | null): HandleStanding {
    return handle === null ? new UnclaimedHandle() : new ClaimedHandle(handle);
  }
}

export class UnknownHandle extends HandleStanding {
  show<Result>(views: HandleViews<Result>): Result {
    return views.checking();
  }

  label(): string {
    return EN.account.noHandle;
  }

  isClaimed(): boolean {
    return false;
  }
}

export class UnclaimedHandle extends HandleStanding {
  show<Result>(views: HandleViews<Result>): Result {
    return views.unclaimed();
  }

  label(): string {
    return EN.account.noHandle;
  }

  isClaimed(): boolean {
    return false;
  }
}

export class ClaimedHandle extends HandleStanding {
  constructor(private readonly text: string) {
    super();
  }

  show<Result>(views: HandleViews<Result>): Result {
    return views.claimed(this.text);
  }

  override handleOrNone(): string {
    return this.text;
  }
  label(): string {
    return `${EN.account.handleIs} ${this.text}`;
  }

  isClaimed(): boolean {
    return true;
  }
}
