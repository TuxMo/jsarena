import type { Challenge } from "../../types";
import { type ChallengeSource, LessonRecord } from "../record";
import solution from "./guest/time-manager-shade.solution.js?raw";
import starter from "./guest/time-manager-shade.starter.js?raw";
import content from "./time-manager-shade.json";
export class TimeManagerShade implements ChallengeSource {
  challenge(): Challenge {
    return new LessonRecord(content, { starter, solution }).challenge();
  }
}
