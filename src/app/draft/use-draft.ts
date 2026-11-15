import { useEffect, useState } from "react";
import { useServices } from "../services/services";
import { DraftClock } from "./draft-clock";
import type { DraftControls } from "./draft-controls";
import { DraftLoading } from "./draft-loading";
import { DraftSender } from "./draft-sender";
import type { DraftSource } from "./draft-source";
import { type DraftState, EmptyDraft } from "./draft-state";

export function useDraft(source: DraftSource): DraftControls | undefined {
  const { now, entropy } = useServices();
  const [state, setState] = useState<DraftState>(EmptyDraft.START);
  useEffect(() => new DraftLoading(source).start(setState), [source]);
  useEffect(() => state.persist(), [state]);
  return state.controls(source, new DraftSender(setState, new DraftClock(now, entropy)));
}
