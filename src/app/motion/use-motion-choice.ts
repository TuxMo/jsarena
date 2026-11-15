import { useEffect, useMemo, useState } from "react";
import { useServices } from "../services/services";
import { MotionChoice } from "./motion-choice";
import { MotionChooser } from "./motion-chooser";
import { MotionLoading } from "./motion-loading";

export function useMotionChoice(): readonly [MotionChoice, MotionChooser] {
  const { settings } = useServices();
  const [choice, change] = useState(MotionChoice.INITIAL);
  useEffect(() => new MotionLoading(settings).start(change), [settings]);
  const chooser = useMemo(() => new MotionChooser(settings, change), [settings]);
  return [choice, chooser];
}
