import type { ReactNode } from "react";
import EN from "../../core/ui/locale/frame.en.json";
import { useAccount } from "./account-context";
import { HandleGate } from "./handle/handle-gate";

export type RequiresHandleProps = {
  readonly action: string;
  readonly children: ReactNode;
};

export function RequiresHandle({ action, children }: RequiresHandleProps) {
  const account = useAccount();
  const standing = account.standing();
  return (
    <>
      {standing.show<ReactNode>({
        checking: () => <p role="status">{EN.account.checking}</p>,
        unclaimed: () => <HandlePrompt action={action} />,
        claimed: () => children,
      })}
    </>
  );
}

export function HandlePrompt({ action }: { readonly action: string }) {
  return (
    <HandleGate onReady={() => undefined}>
      {(start) => (
        <div className="handle-prompt">
          <p>{`${EN.account.chooseHandleTo} ${action}.`}</p>
          <button type="button" onClick={start}>
            {EN.account.handleTitle}
          </button>
        </div>
      )}
    </HandleGate>
  );
}
