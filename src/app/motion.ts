import { MOTION, type MotionPreference } from "../core/storage/settings";
import { useMediaQuery } from "./shell/use-media-query";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

const REDUCED_BY_PREFERENCE: Readonly<Record<MotionPreference, (system: boolean) => boolean>> = {
  [MOTION.system]: (system) => system,
  [MOTION.reduced]: () => true,
  [MOTION.full]: () => false,
};

export function useReducedMotion(preference: MotionPreference): boolean {
  return REDUCED_BY_PREFERENCE[preference](useMediaQuery(REDUCED_MOTION_QUERY));
}
