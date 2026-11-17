import type { Challenge } from "../../types";
import { type ChallengeSource, LessonRecord } from "../record";
import solution from "./guest/wall-bumper.solution.js?raw";
import starter from "./guest/wall-bumper.starter.js?raw";
import content from "./wall-bumper.json";

export class WallBumper implements ChallengeSource {
  challenge(): Challenge {
    return new LessonRecord(content, { starter, solution }).challenge();
  }
}
