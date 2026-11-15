import { Scope } from "../scope/scope";
import type { MotionSetting } from "./motion-setting";

export class MotionScope extends Scope<MotionSetting> {
  static readonly HERE = new MotionScope("Motion settings are not available outside the app");
}
