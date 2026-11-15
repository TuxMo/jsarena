import type { RecordSet } from "../record-set";
import type { ImportOffer } from "./import-offer";
export class LocalImport {
  readonly #offer: ImportOffer;
  readonly #records: Pick<RecordSet, "keys" | "trackAll">;
  constructor(offer: ImportOffer, records: Pick<RecordSet, "keys" | "trackAll">) {
    this.#offer = offer;
    this.#records = records;
  }
  async isPending(accountId: string): Promise<boolean> {
    return this.#offer.isPending(accountId, await this.#records.keys());
  }
  async accept(accountId: string): Promise<void> {
    await this.#offer.accept(accountId);
    await this.#records.trackAll(await this.#records.keys());
  }
  async decline(accountId: string): Promise<void> {
    await this.#offer.decline(accountId);
  }
}
