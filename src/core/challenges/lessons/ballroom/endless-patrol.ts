import { GuestProgram } from "../../../guest/program";
import type { Challenge } from "../../types";
import { type ChallengeSource, LessonRecord } from "../record";
import content from "./endless-patrol.json";
import helpers from "./guest/endless-patrol.helpers.js?raw";
import solution from "./guest/endless-patrol.solution.js?raw";
import starter from "./guest/endless-patrol.starter.js?raw";
export class EndlessPatrol implements ChallengeSource {
  challenge(): Challenge {
    return new LessonRecord(content, {
      starter: new GuestProgram(starter, helpers).text(),
      solution: new GuestProgram(solution, helpers).text(),
    }).challenge();
  }
}
