import type { Challenge } from "../../types";
import { type ChallengeSource, LessonRecord } from "../record";
import solution from "./guest/wandering-skeleton.solution.js?raw";
import starter from "./guest/wandering-skeleton.starter.js?raw";
import content from "./wandering-skeleton.json";
export class WanderingSkeleton implements ChallengeSource {
  challenge(): Challenge {
    return new LessonRecord(content, { starter, solution }).challenge();
  }
}
