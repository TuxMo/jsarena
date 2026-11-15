import type { OfferSync } from "./offer-start";
import type { OfferView } from "./offer-view";

export class ImportChoice {
  constructor(
    private readonly sync: OfferSync,
    private readonly offer: OfferView,
  ) {}

  isPending(): boolean {
    return this.offer.isPending();
  }

  async accept(): Promise<void> {
    await this.sync.acceptImport();
    this.offer.clear();
  }

  async decline(): Promise<void> {
    await this.sync.declineImport();
    this.offer.clear();
  }
}
