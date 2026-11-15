import { DrawerPane } from "./drawer-pane";

export class DrawerSituation {
  constructor(
    private readonly problem: boolean,
    private readonly results: unknown,
  ) {}
  defaultPane(): string {
    return this.problem ? DrawerPane.PROBLEMS.name : DrawerPane.RESULTS.name;
  }
  isFlagged(pane: string): boolean {
    return this.problem && pane === DrawerPane.PROBLEMS.name;
  }
  sameAs(other: DrawerSituation): boolean {
    return this.problem === other.problem && this.results === other.results;
  }
}

export abstract class DrawerChoice {
  abstract resolvedFor(current: DrawerSituation): MadeChoice;
}

export class UnmadeChoice extends DrawerChoice {
  static readonly START = new UnmadeChoice();
  resolvedFor(current: DrawerSituation): MadeChoice {
    return new MadeChoice(current, current.defaultPane());
  }
}

export class MadeChoice extends DrawerChoice {
  constructor(
    private readonly situation: DrawerSituation,
    private readonly chosen: string,
  ) {
    super();
  }
  resolvedFor(current: DrawerSituation): MadeChoice {
    return this.situation.sameAs(current) ? this : new MadeChoice(current, current.defaultPane());
  }
  showing(pane: string): MadeChoice {
    return new MadeChoice(this.situation, pane);
  }
  active(): string {
    return this.chosen;
  }
  isFlagged(pane: string): boolean {
    return this.situation.isFlagged(pane);
  }
}

export class DrawerTabs {
  constructor(
    private readonly choice: MadeChoice,
    private readonly choose: (next: MadeChoice) => void,
  ) {}
  active(): string {
    return this.choice.active();
  }
  isFlagged(pane: string): boolean {
    return this.choice.isFlagged(pane);
  }
  show(pane: string): void {
    this.choose(this.choice.showing(pane));
  }
}
