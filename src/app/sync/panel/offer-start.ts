import { OfferState } from "./offer-state";

export interface OfferSync {
  start(accountId: string): Promise<boolean>;
  stop(): void;
  acceptImport(): Promise<void>;
  declineImport(): Promise<void>;
}

type Offered = (next: OfferState) => void;

export class OfferStart {
  constructor(
    private readonly sync: OfferSync,
    private readonly accountId: string | undefined,
  ) {}

  begin(offered: Offered): () => void {
    const { accountId } = this;
    return accountId === undefined ? () => undefined : this.#start(accountId, offered);
  }

  #start(accountId: string, offered: Offered): () => void {
    let current = true;
    const answer = (pending: boolean) =>
      current && offered(OfferState.offeredTo(pending ? accountId : undefined));
    const started = this.sync.start(accountId);
    void started.then(answer, () => answer(false));
    return () => {
      current = false;
      this.sync.stop();
    };
  }
}
