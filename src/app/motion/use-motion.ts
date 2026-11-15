import { useContext } from "react";
import { MotionScope } from "./motion-scope";
import type { MotionSetting } from "./motion-setting";

export function useMotion(): MotionSetting {
  return useContext(MotionScope.HERE.context).value();
}
