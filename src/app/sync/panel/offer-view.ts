import { OfferState } from "./offer-state";

export class OfferView {
  constructor(
    private readonly pending: boolean,
    private readonly change: (next: OfferState) => void,
  ) {}

  isPending(): boolean {
    return this.pending;
  }

  clear(): void {
    this.change(OfferState.NONE);
  }
}
