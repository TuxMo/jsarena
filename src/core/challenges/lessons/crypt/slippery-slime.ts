import type { Challenge } from "../../types";
import { type ChallengeSource, LessonRecord } from "../record";
import solution from "./guest/slippery-slime.solution.js?raw";
import starter from "./guest/slippery-slime.starter.js?raw";
import content from "./slippery-slime.json";

export class SlipperySlime implements ChallengeSource {
  challenge(): Challenge {
    return new LessonRecord(content, { starter, solution }).challenge();
  }
}
