import type { LanguageId } from "../../contracts/strategy";
import { Challenges } from "../catalog";
import type { Track } from "../track-types";
import type { Challenge, LessonVariant } from "../types";

export class TrackChallengeCollection {
  private readonly challenges: Challenges;
  private readonly track: Track;

  constructor(track: Track) {
    this.track = track;
    const challenges = Challenges.createAll();
    const lessonIds = track.lessonIds;
    const found = lessonIds.map((id) => challenges.find(id));
    this.challenges = Challenges.from(
      found.filter((item): item is Challenge => item !== undefined),
    );
  }

  all(): readonly Challenge[] {
    return this.challenges.all();
  }

  find(id: string | undefined): Challenge | undefined {
    return id && this.track.hasLesson(id) ? this.challenges.find(id) : undefined;
  }

  variantFor(challenge: Challenge, language: LanguageId): LessonVariant | undefined {
    return this.challenges.variantFor(challenge, language);
  }
}
