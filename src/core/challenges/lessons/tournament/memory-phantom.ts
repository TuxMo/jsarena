import type { Challenge } from "../../types";
import { type ChallengeSource, LessonRecord } from "../record";
import solution from "./guest/memory-phantom.solution.js?raw";
import starter from "./guest/memory-phantom.starter.js?raw";
import content from "./memory-phantom.json";
export class MemoryPhantom implements ChallengeSource {
  challenge(): Challenge {
    return new LessonRecord(content, { starter, solution }).challenge();
  }
}
