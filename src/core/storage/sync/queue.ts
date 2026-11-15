import { Accepted, type ParseResult, Rejected } from "../../shape/result";
import type { Shape } from "../../shape/shape";
import { SyncKeyShape } from "../../versions/sync-key";
import type { LocalStore } from "../local-store";
import { SchemaRecordShape } from "../shapes/schema-record";
import { Chain } from "./chain";
import { DurableRecord } from "./durable-record";

type Queued = { readonly schemaVersion: number; readonly keys: readonly string[] };
export type Sender = (keys: readonly string[]) => Promise<void>;
class QueueShape implements Shape<Queued> {
  private static readonly VERSION = 1;
  parse(candidate: unknown): ParseResult<Queued> {
    const keys = new SchemaRecordShape(QueueShape.VERSION).field(candidate, "keys");
    return Array.isArray(keys) ? new Accepted(this.snapshot(keys)) : Rejected.INVALID;
  }
  snapshot(keys: readonly unknown[]): Queued {
    const shape = new SyncKeyShape();
    const valid = keys.filter((key): key is string => shape.accepts(key));
    return { schemaVersion: QueueShape.VERSION, keys: valid };
  }
}
export class SyncQueue {
  private static readonly KEY = "sync:queue";
  private static readonly INVALID_KEY_MESSAGE = "Sync key is not valid.";
  readonly #record: DurableRecord<Queued>;
  readonly #chain = new Chain();
  constructor(store: LocalStore) {
    const empty = new QueueShape().snapshot([]);
    const parse = (raw: unknown) => this.#queued(raw);
    this.#record = new DurableRecord({ store, key: SyncQueue.KEY, parse, empty });
  }
  #queued(raw: unknown): Queued | undefined {
    const parsed = new QueueShape().parse(raw);
    return parsed.isAccepted() ? parsed.value() : undefined;
  }
  async pending(): Promise<readonly string[]> {
    return (await this.#record.read()).keys;
  }
  enqueue(key: string): Promise<boolean> {
    if (!new SyncKeyShape().accepts(key)) {
      return Promise.reject(new RangeError(SyncQueue.INVALID_KEY_MESSAGE));
    }
    return this.#chain.run(() =>
      this.#change((keys) => (keys.includes(key) ? keys : [...keys, key])),
    );
  }
  drain(send: Sender): Promise<void> {
    return this.#chain.run(() => this.#send(send));
  }
  async #send(send: Sender): Promise<void> {
    const keys = await this.pending();
    await send(keys);
    await this.#remove(keys);
  }
  #remove(sent: readonly string[]): Promise<boolean> {
    return this.#change((keys) => keys.filter((key) => !sent.includes(key)));
  }
  async #change(transform: (keys: readonly string[]) => readonly string[]): Promise<boolean> {
    const current = await this.#record.read();
    return this.#record.write(new QueueShape().snapshot(transform(current.keys)));
  }
}
