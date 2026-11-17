import type { Challenge } from "../../types";
import { type ChallengeSource, LessonRecord } from "../record";
import solution from "./guest/modular-wraith.solution.js?raw";
import starter from "./guest/modular-wraith.starter.js?raw";
import content from "./modular-wraith.json";
export class ModularWraith implements ChallengeSource {
  challenge(): Challenge {
    return new LessonRecord(content, { starter, solution }).challenge();
  }
}
