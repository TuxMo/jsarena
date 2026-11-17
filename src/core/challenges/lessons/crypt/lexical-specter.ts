import type { Challenge } from "../../types";
import { type ChallengeSource, LessonRecord } from "../record";
import solution from "./guest/lexical-specter.solution.js?raw";
import starter from "./guest/lexical-specter.starter.js?raw";
import content from "./lexical-specter.json";

export class LexicalSpecter implements ChallengeSource {
  challenge(): Challenge {
    return new LessonRecord(content, { starter, solution }).challenge();
  }
}
