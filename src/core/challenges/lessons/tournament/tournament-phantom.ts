import type { Challenge } from "../../types";
import { type ChallengeSource, LessonRecord } from "../record";
import solution from "./guest/tournament-phantom.solution.js?raw";
import starter from "./guest/tournament-phantom.starter.js?raw";
import content from "./tournament-phantom.json";
export class TournamentPhantom implements ChallengeSource {
  challenge(): Challenge {
    return new LessonRecord(content, { starter, solution }).challenge();
  }
}
