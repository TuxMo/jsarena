export type Settlement = {
  readonly itemId: string;
  readonly revision: number;
  readonly delta: number;
};

export type AcceptedMatch = {
  readonly matchId: string;
  readonly challengeId: string;
  readonly engineVersion: number;
  readonly replayJson: string;
  readonly winner: string;
  readonly acceptedAt: number;
  readonly challenger: Settlement;
  readonly opponent: Settlement;
};
