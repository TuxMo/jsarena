import type { Challenge } from "../types";
import type { TrackChallengesData } from "./TrackChallengesData";

export class TrackChallengesNavigation {
  private readonly data: TrackChallengesData;

  constructor(data: TrackChallengesData) {
    this.data = data;
  }

  positionOf(challenge: Challenge): number {
    return this.data.positionOf(challenge.id) + 1;
  }

  before(challenge: Challenge): Challenge | undefined {
    const position = this.data.positionOf(challenge.id);
    return position === 0 ? undefined : this.data.challengeAt(position - 1);
  }

  after(challenge: Challenge): Challenge | undefined {
    const position = this.data.positionOf(challenge.id);
    return position >= this.data.count() - 1 ? undefined : this.data.challengeAt(position + 1);
  }
}
