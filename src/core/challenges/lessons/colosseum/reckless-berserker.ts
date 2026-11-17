import type { Challenge } from "../../types";
import { type ChallengeSource, LessonRecord } from "../record";
import solution from "./guest/reckless-berserker.solution.js?raw";
import starter from "./guest/reckless-berserker.starter.js?raw";
import content from "./reckless-berserker.json";

export class RecklessBerserker implements ChallengeSource {
  challenge(): Challenge {
    return new LessonRecord(content, { starter, solution }).challenge();
  }
}
