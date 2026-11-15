import type { FormEvent } from "react";
import type { Publisher } from "./publisher";
import type { PublishResult } from "./result";
import { DonePublish, IdlePublish, type PublishState, WorkingPublish } from "./state";
export class FormValues {
  static readonly EMPTY = new FormValues("", IdlePublish.IDLE);
  constructor(
    private readonly text: string,
    private readonly progress: PublishState,
  ) {}
  name(): string {
    return this.text;
  }
  state(): PublishState {
    return this.progress;
  }
  typed(text: string): FormValues {
    return new FormValues(text, this.progress);
  }
  progressed(next: PublishState): FormValues {
    return new FormValues(this.text, next);
  }
}
export class FormSlot {
  constructor(
    private readonly values: FormValues,
    private readonly change: (update: (current: FormValues) => FormValues) => void,
  ) {}
  name(): string {
    return this.values.name();
  }
  state(): PublishState {
    return this.values.state();
  }
  type(text: string): void {
    this.change((current) => current.typed(text));
  }
  begin(): void {
    this.change((current) => current.progressed(WorkingPublish.WORKING));
  }
  finish(result: PublishResult): void {
    this.change((current) => current.progressed(new DonePublish(result)));
  }
}
export class PublishForm {
  constructor(
    private readonly slot: FormSlot,
    private readonly publisher: Publisher,
  ) {}
  name(): string {
    return this.slot.name();
  }
  state(): PublishState {
    return this.slot.state();
  }
  type(text: string): void {
    this.slot.type(text);
  }
  submit(event: FormEvent): void {
    event.preventDefault();
    void this.publish();
  }
  private async publish(): Promise<void> {
    this.slot.begin();
    this.slot.finish(await this.publisher.publish(this.slot.name()));
  }
}
