import { useState } from "react";

export const DRAWER_TABS = {
  results: "results",
  problems: "problems",
  hints: "hints",
  api: "api",
} as const;

export type DrawerTabId = string;

type Choice = {
  readonly problem: boolean;
  readonly results: unknown;
  readonly active: DrawerTabId;
};

export type DrawerTabState = {
  readonly active: DrawerTabId;
  readonly show: (tab: DrawerTabId) => void;
};

function defaultTab(problem: boolean): DrawerTabId {
  return problem ? DRAWER_TABS.problems : DRAWER_TABS.results;
}

function stillValid(choice: Choice | undefined, problem: boolean, results: unknown): boolean {
  return choice?.problem === problem && choice.results === results;
}

export function useDrawerTab(problem: boolean, results: unknown): DrawerTabState {
  const [choice, setChoice] = useState<Choice>();
  const active = stillValid(choice, problem, results) ? choice?.active : undefined;
  return {
    active: active ?? defaultTab(problem),
    show: (tab) => setChoice({ problem, results, active: tab }),
  };
}
