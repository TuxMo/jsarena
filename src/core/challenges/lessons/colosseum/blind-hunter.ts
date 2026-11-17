import type { Challenge } from "../../types";
import { type ChallengeSource, LessonRecord } from "../record";
import content from "./blind-hunter.json";
import solution from "./guest/blind-hunter.solution.js?raw";
import starter from "./guest/blind-hunter.starter.js?raw";
export class BlindHunter implements ChallengeSource {
  challenge(): Challenge {
    return new LessonRecord(content, { starter, solution }).challenge();
  }
}
