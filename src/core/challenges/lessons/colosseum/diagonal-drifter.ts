import type { Challenge } from "../../types";
import { type ChallengeSource, LessonRecord } from "../record";
import content from "./diagonal-drifter.json";
import solution from "./guest/diagonal-drifter.solution.js?raw";
import starter from "./guest/diagonal-drifter.starter.js?raw";

export class DiagonalDrifter implements ChallengeSource {
  challenge(): Challenge {
    return new LessonRecord(content, { starter, solution }).challenge();
  }
}
