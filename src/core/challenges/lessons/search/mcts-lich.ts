import type { Challenge } from "../../types";
import { type ChallengeSource, LessonRecord } from "../record";
import solution from "./guest/mcts-lich.solution.js?raw";
import starter from "./guest/mcts-lich.starter.js?raw";
import content from "./mcts-lich.json";
export class MctsLich implements ChallengeSource {
  challenge(): Challenge {
    return new LessonRecord(content, { starter, solution }).challenge();
  }
}
