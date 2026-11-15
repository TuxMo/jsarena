import type { Draft } from "../../core/storage/draft";
import EN from "../../core/ui/locale/en.json";
import { PublishDialog } from "../../features/gallery/publish/publish-dialog";
import { useServices } from "../services/services";

export type PublishLauncherProps = {
  readonly draft: Draft;
  readonly open: boolean;
  readonly onStart: () => void;
  readonly onClose: () => void;
};

export function PublishLauncher({ draft, open, onStart, onClose }: PublishLauncherProps) {
  const { client } = useServices();
  return (
    <>
      <button type="button" onClick={onStart}>
        {EN.published.publishTitle}
      </button>
      {open && <PublishDialog client={client} draft={draft} onClose={onClose} />}
    </>
  );
}
