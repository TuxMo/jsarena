import type { Challenge } from "../../types";
import { type ChallengeSource, LessonRecord } from "../record";
import content from "./alpha-beta-shade.json";
import solution from "./guest/alpha-beta-shade.solution.js?raw";
import starter from "./guest/alpha-beta-shade.starter.js?raw";
export class AlphaBetaShade implements ChallengeSource {
  challenge(): Challenge {
    return new LessonRecord(content, { starter, solution }).challenge();
  }
}
