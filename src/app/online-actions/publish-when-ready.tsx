import type { Draft } from "../../core/storage/draft";
import { HandleGate } from "../account/handle/handle-gate";
import { useFlag } from "../state/use-flag";
import { PublishLauncher } from "./publish-launcher";

export function PublishWhenReady({ draft }: { readonly draft: Draft }) {
  const open = useFlag();
  return (
    <HandleGate onReady={() => open.raise()}>
      {(start) => (
        <PublishLauncher
          draft={draft}
          open={open.isRaised()}
          onStart={start}
          onClose={() => open.lower()}
        />
      )}
    </HandleGate>
  );
}
