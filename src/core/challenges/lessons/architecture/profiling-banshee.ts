import type { Challenge } from "../../types";
import { type ChallengeSource, LessonRecord } from "../record";
import solution from "./guest/profiling-banshee.solution.js?raw";
import starter from "./guest/profiling-banshee.starter.js?raw";
import content from "./profiling-banshee.json";
export class ProfilingBanshee implements ChallengeSource {
  challenge(): Challenge {
    return new LessonRecord(content, { starter, solution }).challenge();
  }
}
