import type { Draft } from "../../core/storage/draft";

export type DraftSource = {
  readonly load: () => Promise<Draft | undefined>;
  readonly save: (draft: Draft) => Promise<boolean>;
  readonly fallback: () => Promise<Draft>;
};
