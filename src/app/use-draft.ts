import { type Dispatch, type SetStateAction, useEffect, useState } from "react";
import { rerollAppearance } from "../core/appearance/generator";
import type { AppearanceIdentity } from "../core/contracts/appearance";
import type { Strategy } from "../core/contracts/strategy";
import {
  type Draft,
  editDraft,
  replaceSource,
  replaceStrategy,
  restorePrevious,
  withAppearance,
} from "../core/storage/draft";
import { useServices } from "./services";

export type DraftSource = {
  readonly load: () => Promise<Draft | undefined>;
  readonly save: (draft: Draft) => Promise<boolean>;
  readonly fallback: () => Promise<Draft>;
};

export type DraftController = {
  readonly draft: Draft;
  readonly canUndoReroll: boolean;
  readonly edit: (source: string) => void;
  readonly replace: (source: string) => void;
  readonly restore: () => void;
  readonly adopt: (strategy: Strategy, appearance: AppearanceIdentity) => void;
  readonly reroll: () => void;
  readonly undoReroll: () => void;
};

type Change = (draft: Draft, now: number) => Draft;

type Update = (change: Change) => void;

type LoadedDraft = { readonly source: DraftSource; readonly draft: Draft };

type Rerolling = Pick<DraftController, "canUndoReroll" | "reroll" | "undoReroll">;

type Rerolls = { readonly controls: Rerolling; readonly forget: () => void };

export function useDraft(source: DraftSource): DraftController | undefined {
  const [draft, update] = useStoredDraft(source);
  const { controls, forget } = useRerolling(source, draft, update);
  return draft === undefined ? undefined : { draft, ...editing(update, forget), ...controls };
}

function useStoredDraft(source: DraftSource): readonly [Draft | undefined, Update] {
  const { now } = useServices();
  const [loaded, setLoaded] = useState<LoadedDraft | undefined>(undefined);
  useLoad(source, setLoaded);
  useSave(loaded);
  return [loaded?.source === source ? loaded.draft : undefined, updater(setLoaded, now)];
}

function updater(
  setLoaded: Dispatch<SetStateAction<LoadedDraft | undefined>>,
  now: () => number,
): Update {
  return (change) => setLoaded((current) => withChange(current as LoadedDraft, change, now()));
}

function useLoad(source: DraftSource, setLoaded: (loaded: LoadedDraft) => void): void {
  useEffect(() => {
    let current = true;
    void source
      .load()
      .then((stored) => stored ?? source.fallback())
      .then((draft) => current && setLoaded({ source, draft }));
    return () => {
      current = false;
    };
  }, [source, setLoaded]);
}

function useSave(loaded: LoadedDraft | undefined): void {
  useEffect(() => {
    if (loaded !== undefined) {
      void loaded.source.save(loaded.draft);
    }
  }, [loaded]);
}

type Previous = { readonly source: DraftSource; readonly appearance: AppearanceIdentity };

function useRerolling(source: DraftSource, draft: Draft | undefined, update: Update): Rerolls {
  const { entropy } = useServices();
  const [stored, setPrevious] = useState<Previous | undefined>(undefined);
  const previous = stored?.source === source ? stored.appearance : undefined;
  const reroll = () => {
    const current = (draft as Draft).appearance;
    setPrevious({ source, appearance: current });
    update(appearanceChange(rerollAppearance(current, entropy())));
  };
  const undoReroll = () => {
    setPrevious(undefined);
    update(appearanceChange(previous as AppearanceIdentity));
  };
  const controls = { canUndoReroll: previous !== undefined, reroll, undoReroll };
  return { controls, forget: () => setPrevious(undefined) };
}

function editing(
  update: Update,
  forget: () => void,
): Omit<DraftController, keyof Rerolling | "draft"> {
  return {
    edit: (text) => update((draft, now) => editDraft(draft, text, now)),
    replace: (text) => update((draft, now) => replaceSource(draft, text, now)),
    restore: () => update(restorePrevious),
    adopt: (strategy, appearance) => {
      forget();
      update((draft, now) =>
        withAppearance(replaceStrategy(draft, strategy, now), appearance, now),
      );
    },
  };
}

function appearanceChange(appearance: AppearanceIdentity): Change {
  return (draft, now) => withAppearance(draft, appearance, now);
}

function withChange(loaded: LoadedDraft, change: Change, now: number): LoadedDraft {
  return { ...loaded, draft: change(loaded.draft, now) };
}
