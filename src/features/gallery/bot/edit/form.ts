import type { FormEvent } from "react";
import type { PublishIdentity } from "../../publish/identity/identity";
import type { BotUpdater } from "./updater";

export type EditUpdates = {
  readonly identity: (update: (current: PublishIdentity) => PublishIdentity) => void;
  readonly message: (message: string) => void;
};

export class EditSlot {
  constructor(
    private readonly identity: PublishIdentity,
    private readonly updates: EditUpdates,
  ) {}
  name(): string {
    return this.identity.name();
  }
  description(): string {
    return this.identity.description();
  }
  rename(name: string): void {
    this.updates.identity((current) => current.renamed(name));
  }
  describe(description: string): void {
    this.updates.identity((current) => current.described(description));
  }
  async save(updater: BotUpdater): Promise<void> {
    this.updates.message(await updater.save(this.identity));
  }
}

export class EditForm {
  constructor(
    private readonly slot: EditSlot,
    private readonly updater: BotUpdater,
  ) {}
  name(): string {
    return this.slot.name();
  }
  description(): string {
    return this.slot.description();
  }
  rename(name: string): void {
    this.slot.rename(name);
  }
  describe(description: string): void {
    this.slot.describe(description);
  }
  submit(event: FormEvent): void {
    event.preventDefault();
    void this.slot.save(this.updater);
  }
}
