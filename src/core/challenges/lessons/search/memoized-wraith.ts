import type { Challenge } from "../../types";
import { type ChallengeSource, LessonRecord } from "../record";
import solution from "./guest/memoized-wraith.solution.js?raw";
import starter from "./guest/memoized-wraith.starter.js?raw";
import content from "./memoized-wraith.json";
export class MemoizedWraith implements ChallengeSource {
  challenge(): Challenge {
    return new LessonRecord(content, { starter, solution }).challenge();
  }
}
