import type { Challenge } from "../../types";
import { type ChallengeSource, LessonRecord } from "../record";
import solution from "./guest/observable-revenant.solution.js?raw";
import starter from "./guest/observable-revenant.starter.js?raw";
import content from "./observable-revenant.json";
export class ObservableRevenant implements ChallengeSource {
  challenge(): Challenge {
    return new LessonRecord(content, { starter, solution }).challenge();
  }
}
