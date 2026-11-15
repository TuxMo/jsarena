import EN from "../../core/ui/locale/en.json";
export abstract class RunState<Result> {
  abstract status(): string;
  abstract isRunning(): boolean;
  abstract result(): Result | undefined;
}
abstract class Quiet<Result = never> extends RunState<Result> {
  status(): string {
    return "";
  }
  isRunning(): boolean {
    return false;
  }
  result(): Result | undefined {
    return undefined;
  }
}
export class Idle extends Quiet {
  static readonly AT_REST = new Idle();
}
export class Stopped extends Quiet {
  override status(): string {
    return EN.workbench.stopped;
  }
}
export class Failed extends Quiet {
  override status(): string {
    return EN.workbench.failed;
  }
}
export class Running extends Quiet {
  constructor(private readonly progress: string) {
    super();
  }
  override status(): string {
    return this.progress;
  }
  override isRunning(): boolean {
    return true;
  }
}
export class Finished<Result> extends Quiet<Result> {
  constructor(private readonly outcome: Result) {
    super();
  }
  override result(): Result {
    return this.outcome;
  }
}
