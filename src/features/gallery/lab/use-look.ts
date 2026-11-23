import { useEffect, useState } from "react";
import { useServices } from "../../../app/services/services";
import { LabLoading } from "./loading";
import type { LabLook } from "./look";

export function useLabLook(): readonly [LabLook | undefined, (look: LabLook) => void] {
  const { profile } = useServices();
  const [look, setLook] = useState<LabLook>();
  useEffect(() => void new LabLoading(profile).start(setLook), [profile]);
  return [look, setLook];
}
