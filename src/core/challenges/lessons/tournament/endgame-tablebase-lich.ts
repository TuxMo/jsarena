import type { Challenge } from "../../types";
import { type ChallengeSource, LessonRecord } from "../record";
import content from "./endgame-tablebase-lich.json";
import solution from "./guest/endgame-tablebase-lich.solution.js?raw";
import starter from "./guest/endgame-tablebase-lich.starter.js?raw";
export class EndgameTablebaseLich implements ChallengeSource {
  challenge(): Challenge {
    return new LessonRecord(content, { starter, solution }).challenge();
  }
}
