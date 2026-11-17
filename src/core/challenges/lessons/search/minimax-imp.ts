import type { Challenge } from "../../types";
import { type ChallengeSource, LessonRecord } from "../record";
import solution from "./guest/minimax-imp.solution.js?raw";
import starter from "./guest/minimax-imp.starter.js?raw";
import content from "./minimax-imp.json";
export class MinimaxImp implements ChallengeSource {
  challenge(): Challenge {
    return new LessonRecord(content, { starter, solution }).challenge();
  }
}
