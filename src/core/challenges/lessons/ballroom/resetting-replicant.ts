import type { Challenge } from "../../types";
import { type ChallengeSource, LessonRecord } from "../record";
import solution from "./guest/resetting-replicant.solution.js?raw";
import starter from "./guest/resetting-replicant.starter.js?raw";
import content from "./resetting-replicant.json";

export class ResettingReplicant implements ChallengeSource {
  challenge(): Challenge {
    return new LessonRecord(content, { starter, solution }).challenge();
  }
}
