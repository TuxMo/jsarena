import type { Challenge } from "../../types";
import { type ChallengeSource, LessonRecord } from "../record";
import content from "./configurable-phantom.json";
import solution from "./guest/configurable-phantom.solution.js?raw";
import starter from "./guest/configurable-phantom.starter.js?raw";
export class ConfigurablePhantom implements ChallengeSource {
  challenge(): Challenge {
    return new LessonRecord(content, { starter, solution }).challenge();
  }
}
