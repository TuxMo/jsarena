import type { AppearanceIdentity } from "../contracts/appearance";
import type { Strategy } from "../contracts/strategy";
import { hasExactKeys, isAppearanceIdentity, isRecord, isStrategy } from "./validation";

export const DRAFT_SCHEMA_VERSION = 2;

const HISTORY_LIMIT = 10;
const DRAFT_KEYS = ["schemaVersion", "strategy", "appearance", "updatedAt", "history"];

export type Draft = {
  readonly schemaVersion: number;
  readonly strategy: Strategy;
  readonly appearance: AppearanceIdentity;
  readonly updatedAt: number;
  readonly history: readonly Strategy[];
};

export function newDraft(strategy: Strategy, appearance: AppearanceIdentity, now: number): Draft {
  return { schemaVersion: DRAFT_SCHEMA_VERSION, strategy, appearance, updatedAt: now, history: [] };
}

export function editDraft(draft: Draft, source: string, now: number): Draft {
  return { ...draft, strategy: { ...draft.strategy, source }, updatedAt: now };
}

export function replaceSource(draft: Draft, source: string, now: number): Draft {
  return replaceStrategy(draft, { ...draft.strategy, source }, now);
}
export function replaceStrategy(draft: Draft, strategy: Strategy, now: number): Draft {
  if (strategy.language === draft.strategy.language && strategy.source === draft.strategy.source) {
    return draft;
  }
  const history = [draft.strategy, ...draft.history].slice(0, HISTORY_LIMIT);
  return { ...draft, strategy, history, updatedAt: now };
}

export function restorePrevious(draft: Draft, now: number): Draft {
  const [previous, ...older] = draft.history;
  if (previous === undefined) {
    return draft;
  }
  return { ...draft, strategy: previous, history: older, updatedAt: now };
}

export function withAppearance(draft: Draft, appearance: AppearanceIdentity, now: number): Draft {
  return { ...draft, appearance, updatedAt: now };
}

export function readDraft(value: unknown): Draft | undefined {
  if (
    !isRecord(value) ||
    !hasExactKeys(value, DRAFT_KEYS) ||
    value.schemaVersion !== DRAFT_SCHEMA_VERSION
  ) {
    return undefined;
  }
  const valid =
    isStrategy(value.strategy) &&
    isAppearanceIdentity(value.appearance) &&
    Number.isFinite(value.updatedAt) &&
    isHistory(value.history);
  return valid ? (value as Draft) : undefined;
}

function isHistory(value: unknown): boolean {
  return (
    Array.isArray(value) &&
    value.length <= HISTORY_LIMIT &&
    value.every((entry) => isStrategy(entry))
  );
}
