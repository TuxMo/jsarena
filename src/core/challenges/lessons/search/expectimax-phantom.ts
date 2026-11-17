import type { Challenge } from "../../types";
import { type ChallengeSource, LessonRecord } from "../record";
import content from "./expectimax-phantom.json";
import solution from "./guest/expectimax-phantom.solution.js?raw";
import starter from "./guest/expectimax-phantom.starter.js?raw";
export class ExpectimaxPhantom implements ChallengeSource {
  challenge(): Challenge {
    return new LessonRecord(content, { starter, solution }).challenge();
  }
}
