import type { Challenge } from "../../types";
import { type ChallengeSource, LessonRecord } from "../record";
import content from "./ghost-of-zero.json";
import solution from "./guest/ghost-of-zero.solution.js?raw";
import starter from "./guest/ghost-of-zero.starter.js?raw";

export class GhostOfZero implements ChallengeSource {
  challenge(): Challenge {
    return new LessonRecord(content, { starter, solution }).challenge();
  }
}
