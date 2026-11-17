import type { Challenge } from "../../types";
import { type ChallengeSource, LessonRecord } from "../record";
import solution from "./guest/loose-mummy.solution.js?raw";
import starter from "./guest/loose-mummy.starter.js?raw";
import content from "./loose-mummy.json";

export class LooseMummy implements ChallengeSource {
  challenge(): Challenge {
    return new LessonRecord(content, { starter, solution }).challenge();
  }
}
