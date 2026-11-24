import { useState } from "react";
import type { ApiClient } from "../../../../app/api/client";
import type { BotPage } from "../../../../app/api/endpoints/published";
import EN from "../../../../core/ui/locale/en.json";
import { EditPanel } from "./edit-panel";

export type EditButtonProps = {
  readonly client: ApiClient;
  readonly bot: BotPage;
  readonly onSaved: () => void;
};

export function EditButton({ client, bot, onSaved }: EditButtonProps) {
  const [open, setOpen] = useState(false);
  const close = () => {
    setOpen(false);
    onSaved();
  };
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        {EN.published.edit}
      </button>
      {open ? <EditPanel client={client} bot={bot} onClose={close} /> : null}
    </>
  );
}
