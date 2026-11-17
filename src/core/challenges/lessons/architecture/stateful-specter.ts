import type { Challenge } from "../../types";
import { type ChallengeSource, LessonRecord } from "../record";
import solution from "./guest/stateful-specter.solution.js?raw";
import starter from "./guest/stateful-specter.starter.js?raw";
import content from "./stateful-specter.json";
export class StatefulSpecter implements ChallengeSource {
  challenge(): Challenge {
    return new LessonRecord(content, { starter, solution }).challenge();
  }
}
