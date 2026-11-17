import type { Challenge } from "../../types";
import { type ChallengeSource, LessonRecord } from "../record";
import solution from "./guest/half-hearted-homunculus.solution.js?raw";
import starter from "./guest/half-hearted-homunculus.starter.js?raw";
import content from "./half-hearted-homunculus.json";

export class HalfHeartedHomunculus implements ChallengeSource {
  challenge(): Challenge {
    return new LessonRecord(content, { starter, solution }).challenge();
  }
}
