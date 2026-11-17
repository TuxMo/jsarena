import type { Challenge } from "../../types";
import { type ChallengeSource, LessonRecord } from "../record";
import solution from "./guest/opening-book-phantom.solution.js?raw";
import starter from "./guest/opening-book-phantom.starter.js?raw";
import content from "./opening-book-phantom.json";
export class OpeningBookPhantom implements ChallengeSource {
  challenge(): Challenge {
    return new LessonRecord(content, { starter, solution }).challenge();
  }
}
