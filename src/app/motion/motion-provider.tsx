import type { ReactNode } from "react";
import { MotionScope } from "./motion-scope";
import { useMotionSetting } from "./use-motion-setting";

export function MotionProvider({ children }: { readonly children: ReactNode }) {
  const setting = useMotionSetting();
  const scope = MotionScope.HERE;
  return <scope.context.Provider value={scope.held(setting)}>{children}</scope.context.Provider>;
}
