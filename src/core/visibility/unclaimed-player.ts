import { OwnerStatus, type OwnerStatusName } from "./facts";

export type StandingFacts = {
  readonly handle: string | null;
  readonly status: OwnerStatusName;
};

export class PlayerStanding implements StandingFacts {
  static readonly UNCLAIMED = new PlayerStanding(null, OwnerStatus.ACTIVE.name);

  private constructor(
    readonly handle: string | null,
    readonly status: OwnerStatusName,
  ) {}

  standingFrom(stored: StandingFacts | undefined): StandingFacts {
    return stored ?? this;
  }
}
