import type { Challenge } from "../../types";
import { type ChallengeSource, LessonRecord } from "../record";
import content from "./dijkstra-phantom.json";
import solution from "./guest/dijkstra-phantom.solution.js?raw";
import starter from "./guest/dijkstra-phantom.starter.js?raw";
export class DijkstraPhantom implements ChallengeSource {
  challenge(): Challenge {
    return new LessonRecord(content, { starter, solution }).challenge();
  }
}
