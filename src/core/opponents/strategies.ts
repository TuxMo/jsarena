import { GuestProgram } from "../guest/program";
import chaser from "./guest/chaser.js?raw";
import movement from "./guest/movement.js?raw";
import patrol from "./guest/patrol.js?raw";
import survivor from "./guest/survivor.js?raw";
export interface OpponentSource {
  text(): string;
}
export class PatrolSource implements OpponentSource {
  text(): string {
    return patrol;
  }
}
export class ChaserSource implements OpponentSource {
  text(): string {
    return new GuestProgram(chaser, movement).text();
  }
}
export class SurvivorSource implements OpponentSource {
  text(): string {
    return new GuestProgram(survivor, movement).text();
  }
}
