import type { HandleResult } from "../session/handle-change";
export class HandleAttempt {
  static readonly IDLE = new HandleAttempt(false, "");
  static readonly SAVING = new HandleAttempt(true, "");
  private constructor(
    private readonly working: boolean,
    private readonly problem: string,
  ) {}
  static settled(result: HandleResult): HandleAttempt {
    return new HandleAttempt(false, result.ok ? "" : result.message);
  }
  busy(): boolean {
    return this.working;
  }
  error(): string {
    return this.problem;
  }
}
export class HandleFormState {
  static readonly EMPTY = new HandleFormState("", HandleAttempt.IDLE);
  private constructor(
    readonly value: string,
    readonly attempt: HandleAttempt,
  ) {}
  typed(text: string): HandleFormState {
    return new HandleFormState(text, this.attempt);
  }
  saving(): HandleFormState {
    return new HandleFormState(this.value, HandleAttempt.SAVING);
  }
  settled(result: HandleResult): HandleFormState {
    return new HandleFormState(this.value, HandleAttempt.settled(result));
  }
}
