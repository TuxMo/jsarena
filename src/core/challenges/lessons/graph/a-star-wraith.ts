import type { Challenge } from "../../types";
import { type ChallengeSource, LessonRecord } from "../record";
import content from "./a-star-wraith.json";
import solution from "./guest/a-star-wraith.solution.js?raw";
import starter from "./guest/a-star-wraith.starter.js?raw";
export class AStarWraith implements ChallengeSource {
  challenge(): Challenge {
    return new LessonRecord(content, { starter, solution }).challenge();
  }
}
