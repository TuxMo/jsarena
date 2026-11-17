import type { Challenge } from "../../types";
import { type ChallengeSource, LessonRecord } from "../record";
import solution from "./guest/stringy-spider.solution.js?raw";
import starter from "./guest/stringy-spider.starter.js?raw";
import content from "./stringy-spider.json";

export class StringySpider implements ChallengeSource {
  challenge(): Challenge {
    return new LessonRecord(content, { starter, solution }).challenge();
  }
}
