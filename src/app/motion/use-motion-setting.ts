import { useMemo } from "react";
import { MediaQuery } from "../shell/media/media-query";
import { useMediaQuery } from "../shell/media/use-media-query";
import { MotionSetting } from "./motion-setting";
import { useMotionChoice } from "./use-motion-choice";

export function useMotionSetting(): MotionSetting {
  const [choice, chooser] = useMotionChoice();
  const systemReduced = useMediaQuery(MediaQuery.REDUCED_MOTION);
  return useMemo(
    () => new MotionSetting(choice.look(systemReduced), chooser),
    [choice, systemReduced, chooser],
  );
}
