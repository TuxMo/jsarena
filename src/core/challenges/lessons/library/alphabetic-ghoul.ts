import type { Challenge } from "../../types";
import { type ChallengeSource, LessonRecord } from "../record";
import content from "./alphabetic-ghoul.json";
import solution from "./guest/alphabetic-ghoul.solution.js?raw";
import starter from "./guest/alphabetic-ghoul.starter.js?raw";

export class AlphabeticGhoul implements ChallengeSource {
  challenge(): Challenge {
    return new LessonRecord(content, { starter, solution }).challenge();
  }
}
