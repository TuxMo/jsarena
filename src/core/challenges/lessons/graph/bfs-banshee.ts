import type { Challenge } from "../../types";
import { type ChallengeSource, LessonRecord } from "../record";
import content from "./bfs-banshee.json";
import solution from "./guest/bfs-banshee.solution.js?raw";
import starter from "./guest/bfs-banshee.starter.js?raw";
export class BfsBanshee implements ChallengeSource {
  challenge(): Challenge {
    return new LessonRecord(content, { starter, solution }).challenge();
  }
}
