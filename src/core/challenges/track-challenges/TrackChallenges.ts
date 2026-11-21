import type { LanguageId } from "../../contracts/strategy";
import type { Track } from "../track-types";
import type { Challenge, LessonVariant } from "../types";
import { TrackChallengesData } from "./TrackChallengesData";
import { TrackChallengesNavigation } from "./TrackChallengesNavigation";

export type TrackLesson = {
  readonly challenge: Challenge;
  readonly variant: LessonVariant;
  readonly track: Track;
};

export class TrackChallenges {
  private readonly data: TrackChallengesData;
  private readonly navigation: TrackChallengesNavigation;

  constructor(track: Track) {
    this.data = TrackChallengesData.create(track);
    this.navigation = new TrackChallengesNavigation(this.data);
  }

  count(): number {
    return this.data.count();
  }
  all(): readonly Challenge[] {
    return this.data.allChallenges();
  }
  find(id: string | undefined): Challenge | undefined {
    return this.data.findChallenge(id);
  }

  variantFor(challenge: Challenge, language: LanguageId): LessonVariant | undefined {
    return this.data.variantFor(challenge, language);
  }

  lesson(id: string | undefined, language: LanguageId): TrackLesson | undefined {
    const challenge = this.find(id);
    if (!challenge) {
      return undefined;
    }
    const variant = this.variantFor(challenge, language);
    return variant ? { challenge, variant, track: this.data.trackRef() } : undefined;
  }

  positionOf(challenge: Challenge): number {
    return this.navigation.positionOf(challenge);
  }
  before(challenge: Challenge): Challenge | undefined {
    return this.navigation.before(challenge);
  }
  after(challenge: Challenge): Challenge | undefined {
    return this.navigation.after(challenge);
  }
}
