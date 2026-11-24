import { useState } from "react";
import type { ApiClient } from "../../../../app/api/client";
import type { BotPage } from "../../../../app/api/endpoints/published";
import { PublishIdentity } from "../../publish/identity/identity";
import { EditForm, EditSlot } from "./form";
import { BotUpdater } from "./updater";

export function useEdit(client: ApiClient, bot: BotPage) {
  const opening = () => PublishIdentity.named(bot.displayName).described(bot.description);
  const [identity, setIdentity] = useState(opening);
  const [message, setMessage] = useState("");
  const slot = new EditSlot(identity, { identity: setIdentity, message: setMessage });
  return { form: new EditForm(slot, new BotUpdater({ client, bot })), message };
}
