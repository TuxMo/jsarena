import { useState } from "react";
import type { ApiClient } from "../../../app/api/client";
import { useServices } from "../../../app/services/services";
import type { Draft } from "../../../core/storage/draft";
import { SandboxCheck } from "./check/sandbox-check";
import { FormSlot, FormValues, PublishForm } from "./form";
import { Publisher } from "./publisher";
export function usePublishForm(client: ApiClient, draft: Draft): PublishForm {
  const { runtimes, newId } = useServices();
  const [values, change] = useState(FormValues.EMPTY);
  const publisher = new Publisher({ client, check: new SandboxCheck(runtimes), newId }, draft);
  return new PublishForm(new FormSlot(values, change), publisher);
}
