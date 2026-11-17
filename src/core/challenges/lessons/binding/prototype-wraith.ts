import type { Challenge } from "../../types";
import { type ChallengeSource, LessonRecord } from "../record";
import solution from "./guest/prototype-wraith.solution.js?raw";
import starter from "./guest/prototype-wraith.starter.js?raw";
import content from "./prototype-wraith.json";
export class PrototypeWraith implements ChallengeSource {
  challenge(): Challenge {
    return new LessonRecord(content, { starter, solution }).challenge();
  }
}
