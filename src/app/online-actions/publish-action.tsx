import type { Draft } from "../../core/storage/draft";
import EN from "../../core/ui/locale/frame.en.json";
import { RequiresSession } from "../account/requires-session";
import { PublishWhenReady } from "./publish-when-ready";

export function PublishAction({ draft }: { readonly draft: Draft }) {
  return (
    <RequiresSession action={EN.account.publishAction}>
      <PublishWhenReady draft={draft} />
    </RequiresSession>
  );
}
