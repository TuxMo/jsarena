import type { Challenge } from "../../types";
import { type ChallengeSource, LessonRecord } from "../record";
import solution from "./guest/leaky-lich.solution.js?raw";
import starter from "./guest/leaky-lich.starter.js?raw";
import content from "./leaky-lich.json";

export class LeakyLich implements ChallengeSource {
  challenge(): Challenge {
    return new LessonRecord(content, { starter, solution }).challenge();
  }
}
