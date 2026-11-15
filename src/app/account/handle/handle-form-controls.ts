import type { FormEvent } from "react";
import type { AccountSession } from "../session/account-session";
import type { HandleResult } from "../session/handle-change";
import type { HandleFormState } from "./handle-form-state";
export class HandleFormFields {
  constructor(
    private readonly state: HandleFormState,
    private readonly show: (next: HandleFormState) => void,
  ) {}
  value(): string {
    return this.state.value;
  }
  busy(): boolean {
    const { attempt } = this.state;
    return attempt.busy();
  }
  error(): string {
    const { attempt } = this.state;
    return attempt.error();
  }
  type(text: string): void {
    this.show(this.state.typed(text));
  }
  saving(): void {
    this.show(this.state.saving());
  }
  settled(result: HandleResult): void {
    this.show(this.state.settled(result));
  }
}
export class HandleSubmission {
  constructor(
    private readonly session: AccountSession,
    private readonly onSaved: () => void,
  ) {}
  async save(fields: HandleFormFields): Promise<void> {
    fields.saving();
    const result = await this.session.saveHandle(fields.value());
    fields.settled(result);
    if (result.ok) {
      this.onSaved();
    }
  }
}
export class HandleFormControls {
  constructor(
    private readonly fields: HandleFormFields,
    private readonly submission: HandleSubmission,
  ) {}
  value(): string {
    return this.fields.value();
  }
  busy(): boolean {
    return this.fields.busy();
  }
  error(): string {
    return this.fields.error();
  }
  type(text: string): void {
    this.fields.type(text);
  }
  submit(event: FormEvent): void {
    event.preventDefault();
    void this.submission.save(this.fields);
  }
}
