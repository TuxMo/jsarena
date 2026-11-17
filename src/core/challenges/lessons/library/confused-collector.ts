import type { Challenge } from "../../types";
import { type ChallengeSource, LessonRecord } from "../record";
import content from "./confused-collector.json";
import solution from "./guest/confused-collector.solution.js?raw";
import starter from "./guest/confused-collector.starter.js?raw";

export class ConfusedCollector implements ChallengeSource {
  challenge(): Challenge {
    return new LessonRecord(content, { starter, solution }).challenge();
  }
}
