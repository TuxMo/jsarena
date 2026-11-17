import type { Challenge } from "../../types";
import { type ChallengeSource, LessonRecord } from "../record";
import content from "./abyss-stalker.json";
import solution from "./guest/abyss-stalker.solution.js?raw";
import starter from "./guest/abyss-stalker.starter.js?raw";

export class AbyssStalker implements ChallengeSource {
  challenge(): Challenge {
    return new LessonRecord(content, { starter, solution }).challenge();
  }
}
