import type { FormEvent } from "react";
import { BotNameGenerator } from "../../../core/identity/bot-name";
import { PublishIdentity } from "./identity/identity";
import type { Publisher } from "./publisher";
import type { PublishResult } from "./result";
import { DonePublish, IdlePublish, type PublishState, WorkingPublish } from "./state";
export class FormValues {
  static readonly EMPTY = new FormValues(PublishIdentity.named(""), IdlePublish.IDLE);
  constructor(
    private readonly fields: PublishIdentity,
    private readonly progress: PublishState,
  ) {}
  static named(name: string): FormValues {
    return new FormValues(PublishIdentity.named(name), IdlePublish.IDLE);
  }
  name(): string {
    return this.fields.name();
  }
  description(): string {
    return this.fields.description();
  }
  identity(): PublishIdentity {
    return this.fields;
  }
  state(): PublishState {
    return this.progress;
  }
  typed(text: string): FormValues {
    return new FormValues(this.fields.renamed(text), this.progress);
  }
  described(text: string): FormValues {
    return new FormValues(this.fields.described(text), this.progress);
  }
  progressed(next: PublishState): FormValues {
    return new FormValues(this.fields, next);
  }
}
export class FormOpening {
  constructor(private readonly entropy: () => number) {}
  initializer(): () => FormValues {
    return () => this.values();
  }
  values(): FormValues {
    return FormValues.named(new BotNameGenerator(this.entropy).next());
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
  description(): string {
    return this.values.description();
  }
  identity(): PublishIdentity {
    return this.values.identity();
  }
  state(): PublishState {
    return this.values.state();
  }
  type(text: string): void {
    this.change((current) => current.typed(text));
  }
  describe(text: string): void {
    this.change((current) => current.described(text));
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
  description(): string {
    return this.slot.description();
  }
  state(): PublishState {
    return this.slot.state();
  }
  type(text: string): void {
    this.slot.type(text);
  }
  describe(text: string): void {
    this.slot.describe(text);
  }
  submit(event: FormEvent): void {
    event.preventDefault();
    void this.publish();
  }
  private async publish(): Promise<void> {
    this.slot.begin();
    this.slot.finish(await this.publisher.publish(this.slot.identity()));
  }
}
