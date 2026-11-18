import { Challenges } from "../../../core/challenges/catalog";
import type { Challenge } from "../../../core/challenges/types";
export class Course {
  static readonly STANDARD = new Course(Challenges.createAll());
  private constructor(private readonly challenges: Challenges) {}
  private all(): readonly Challenge[] {
    return this.challenges.all();
  }
  count(): number {
    return this.all().length;
  }
  positionOf(challenge: Challenge): number {
    return this.all().indexOf(challenge) + 1;
  }
  before(challenge: Challenge): Challenge | undefined {
    return this.all()[this.positionOf(challenge) - 2];
  }
  after(challenge: Challenge): Challenge | undefined {
    return this.all()[this.positionOf(challenge)];
  }
  lessons<Shown>(project: (challenge: Challenge, position: number) => Shown): Shown[] {
    return this.all().map((challenge, index) => project(challenge, index + 1));
  }
  where(keep: (challenge: Challenge) => boolean): Challenge[] {
    return this.all().filter(keep);
  }
  firstWhere(match: (challenge: Challenge) => boolean): Challenge | undefined {
    return this.all().find(match);
  }
}
