import type { Challenge } from "../../types";
import { type ChallengeSource, LessonRecord } from "../record";
import solution from "./guest/learning-shade.solution.js?raw";
import starter from "./guest/learning-shade.starter.js?raw";
import content from "./learning-shade.json";
export class LearningShade implements ChallengeSource {
  challenge(): Challenge {
    return new LessonRecord(content, { starter, solution }).challenge();
  }
}
