import { useEffect, useState } from "react";
import { useServices } from "../../../app/services/services";
import type { AppearanceLook } from "../../../core/appearance/customization/look";
import { LabLoading } from "./loading";

export function useLabLook(): readonly [
  AppearanceLook | undefined,
  (look: AppearanceLook) => void,
] {
  const { profile } = useServices();
  const [look, setLook] = useState<AppearanceLook>();
  useEffect(() => void new LabLoading(profile).start(setLook), [profile]);
  return [look, setLook];
}
