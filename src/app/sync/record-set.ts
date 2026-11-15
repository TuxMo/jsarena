import type { SyncQueue } from "../../core/storage/sync/queue";
import type { SyncJob } from "./loop/runs";
export interface Records {
  keys(): Promise<readonly string[]>;
  push(keys: readonly string[]): Promise<void>;
  pull(): Promise<void>;
}
export class RecordSet implements SyncJob {
  readonly #members: readonly Records[];
  readonly #queue: SyncQueue;
  constructor(members: readonly Records[], queue: SyncQueue) {
    this.#members = members;
    this.#queue = queue;
  }
  async keys(): Promise<readonly string[]> {
    const held = await Promise.all(this.#members.map((member) => member.keys()));
    return held.flat();
  }
  push(): Promise<void> {
    return this.#queue.drain((keys) => this.#pushAll(keys));
  }
  async pull(): Promise<void> {
    for (const member of this.#members) {
      await member.pull();
    }
  }
  async track(key: string): Promise<void> {
    await this.#queue.enqueue(key);
  }
  async trackAll(keys: readonly string[]): Promise<void> {
    for (const key of keys) {
      await this.track(key);
    }
  }
  async #pushAll(keys: readonly string[]): Promise<void> {
    for (const member of this.#members) {
      await member.push(keys);
    }
  }
}
