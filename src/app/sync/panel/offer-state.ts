export class OfferState {
  static readonly NONE = new OfferState(undefined);

  private constructor(private readonly accountId: string | undefined) {}

  static offeredTo(accountId: string | undefined): OfferState {
    return new OfferState(accountId);
  }

  isPendingFor(accountId: string | undefined): boolean {
    return accountId !== undefined && this.accountId === accountId;
  }
}
