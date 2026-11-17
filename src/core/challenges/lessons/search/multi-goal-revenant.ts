import type { Challenge } from "../../types";
import { type ChallengeSource, LessonRecord } from "../record";
import solution from "./guest/multi-goal-revenant.solution.js?raw";
import starter from "./guest/multi-goal-revenant.starter.js?raw";
import content from "./multi-goal-revenant.json";
export class MultiGoalRevenant implements ChallengeSource {
  challenge(): Challenge {
    return new LessonRecord(content, { starter, solution }).challenge();
  }
}
