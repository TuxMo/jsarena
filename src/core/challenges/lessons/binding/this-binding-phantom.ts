import type { Challenge } from "../../types";
import { type ChallengeSource, LessonRecord } from "../record";
import solution from "./guest/this-binding-phantom.solution.js?raw";
import starter from "./guest/this-binding-phantom.starter.js?raw";
import content from "./this-binding-phantom.json";
export class ThisBindingPhantom implements ChallengeSource {
  challenge(): Challenge {
    return new LessonRecord(content, { starter, solution }).challenge();
  }
}
