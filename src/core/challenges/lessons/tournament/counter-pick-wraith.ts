import type { Challenge } from "../../types";
import { type ChallengeSource, LessonRecord } from "../record";
import content from "./counter-pick-wraith.json";
import solution from "./guest/counter-pick-wraith.solution.js?raw";
import starter from "./guest/counter-pick-wraith.starter.js?raw";
export class CounterPickWraith implements ChallengeSource {
  challenge(): Challenge {
    return new LessonRecord(content, { starter, solution }).challenge();
  }
}
