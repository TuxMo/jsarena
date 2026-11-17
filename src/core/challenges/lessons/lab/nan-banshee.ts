import type { Challenge } from "../../types";
import { type ChallengeSource, LessonRecord } from "../record";
import solution from "./guest/nan-banshee.solution.js?raw";
import starter from "./guest/nan-banshee.starter.js?raw";
import content from "./nan-banshee.json";

export class NanBanshee implements ChallengeSource {
  challenge(): Challenge {
    return new LessonRecord(content, { starter, solution }).challenge();
  }
}
