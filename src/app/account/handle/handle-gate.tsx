import type { ReactNode } from "react";
import { HandleDialog } from "./handle-dialog";
import { useHandleGate } from "./use-handle-gate";

export type HandleGateProps = {
  readonly onReady: () => void;
  readonly children: (start: () => void) => ReactNode;
};

export function HandleGate({ onReady, children }: HandleGateProps) {
  const gate = useHandleGate(onReady);
  return (
    <>
      {children(() => gate.start())}
      {gate.isAsking() ? (
        <HandleDialog onSaved={() => gate.saved()} onDismiss={() => gate.dismiss()} />
      ) : null}
    </>
  );
}
