import type { Challenge } from "../../types";
import { type ChallengeSource, LessonRecord } from "../record";
import solution from "./guest/mutating-mimic.solution.js?raw";
import starter from "./guest/mutating-mimic.starter.js?raw";
import content from "./mutating-mimic.json";

export class MutatingMimic implements ChallengeSource {
  challenge(): Challenge {
    return new LessonRecord(content, { starter, solution }).challenge();
  }
}
