import type { LanguageId } from "../../contracts/strategy";
import type { Track } from "../track-types";
import type { Challenge, LessonVariant } from "../types";
import { TrackChallengeCollection } from "./TrackChallengeCollection";

export class TrackChallengesData {
  private readonly _track: Track;
  private readonly _challenges: TrackChallengeCollection;

  private constructor(track: Track, challenges: TrackChallengeCollection) {
    this._track = track;
    this._challenges = challenges;
  }

  static create(track: Track): TrackChallengesData {
    return new TrackChallengesData(track, new TrackChallengeCollection(track));
  }

  trackRef(): Track {
    return this._track;
  }
  count(): number {
    return this._track.count();
  }
  positionOf(id: string): number {
    return this._track.positionOf(id);
  }
  lessonAt(position: number): string | undefined {
    return this._track.lessonAt(position);
  }
  allChallenges(): readonly Challenge[] {
    return this._challenges.all();
  }

  challengeAt(position: number): Challenge | undefined {
    const lessonId = this.lessonAt(position);
    return this.findChallenge(lessonId);
  }

  findChallenge(id: string | undefined): Challenge | undefined {
    return this._challenges.find(id);
  }

  variantFor(challenge: Challenge, language: LanguageId): LessonVariant | undefined {
    return this._challenges.variantFor(challenge, language);
  }
}
