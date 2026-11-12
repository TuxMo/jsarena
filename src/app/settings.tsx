import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { DEFAULT_SETTINGS, type MotionPreference } from "../core/storage/settings";
import { useReducedMotion } from "./motion";
import { useServices } from "./services";

export type MotionSetting = {
  readonly preference: MotionPreference;
  readonly reduced: boolean;
  readonly choose: (preference: MotionPreference) => void;
};

const MotionContext = createContext<MotionSetting | undefined>(undefined);

export function MotionProvider({ children }: { readonly children: ReactNode }) {
  const [preference, choose] = useMotionPreference();
  const reduced = useReducedMotion(preference);
  const value = useMemo(() => ({ preference, reduced, choose }), [preference, reduced, choose]);
  return <MotionContext.Provider value={value}>{children}</MotionContext.Provider>;
}

function useMotionPreference(): readonly [MotionPreference, (next: MotionPreference) => void] {
  const { settings } = useServices();
  const [chosen, setChosen] = useState<MotionPreference | undefined>(undefined);
  const [saved, setSaved] = useState<MotionPreference>(DEFAULT_SETTINGS.motion);
  useEffect(() => void settings.load().then((loaded) => setSaved(loaded.motion)), [settings]);
  const choose = useCallback(
    (next: MotionPreference) => {
      setChosen(next);
      void settings.save({ motion: next });
    },
    [settings],
  );
  return [chosen ?? saved, choose];
}

export function useMotion(): MotionSetting {
  const motion = useContext(MotionContext);
  if (motion === undefined) {
    throw new Error("Motion settings are not available outside the app");
  }
  return motion;
}
