import type { Challenge } from "../../types";
import { type ChallengeSource, LessonRecord } from "../record";
import content from "./amnesiac-apparition.json";
import solution from "./guest/amnesiac-apparition.solution.js?raw";
import starter from "./guest/amnesiac-apparition.starter.js?raw";

export class AmnesiacApparition implements ChallengeSource {
  challenge(): Challenge {
    return new LessonRecord(content, { starter, solution }).challenge();
  }
}
