import type { ReactNode } from "react";
import { Loading } from "../shell/loading";
import type { Remote } from "./remote";
import { RemoteFailure } from "./remote-failure";

export type RemoteStateProps<Value> = {
  readonly remote: Remote<Value>;
  readonly retry: () => void;
  readonly loadingText: string;
  readonly children: (value: Value) => ReactNode;
};

export function RemoteState<Value>({
  remote,
  retry,
  loadingText,
  children,
}: RemoteStateProps<Value>) {
  return (
    <>
      {remote.show({
        loading: () => <Loading text={loadingText} />,
        failed: (failure) => <RemoteFailure failure={failure} onRetry={retry} />,
        ready: children,
      })}
    </>
  );
}
