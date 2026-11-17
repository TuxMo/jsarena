import type { Challenge } from "../../types";
import { type ChallengeSource, LessonRecord } from "../record";
import content from "./de-morgans-poltergeist.json";
import solution from "./guest/de-morgans-poltergeist.solution.js?raw";
import starter from "./guest/de-morgans-poltergeist.starter.js?raw";

export class DeMorgansPoltergeist implements ChallengeSource {
  challenge(): Challenge {
    return new LessonRecord(content, { starter, solution }).challenge();
  }
}
