import { type Appearance, NO_ACCESSORY } from "../appearance/catalog";
import type { ChallengeVerdict } from "../challenges/types";
import { DIAGNOSTIC_KINDS, type Diagnostic, type ResultProblem } from "../contracts/decision";
import { type ArenaEvent, EVENT_KINDS } from "../contracts/event";
import { ACTOR_STATUSES, type ActorStatus, type Coordinates } from "../contracts/state";
import type { KnownLanguage, LanguageId } from "../contracts/strategy";
import type { DuelVerdict } from "../engine/match/duel";
import type { PresentedActor } from "../renderer/presentation";
import type { Combatant } from "../replay/record";
import { EN, type LanguageCopy } from "./locale/en";

const STATUS_NOTES: Readonly<Partial<Record<ActorStatus, string>>> = {
  [ACTOR_STATUSES.defeated]: EN.board.defeated,
  [ACTOR_STATUSES.faulted]: EN.board.faulted,
};

export type NameOf = (actorId: string) => string;

export type LanguageOf = (actorId: string) => LanguageId | undefined;

export type DiagnosticText = {
  readonly title: string;
  readonly explanation: string;
  readonly recovery: string;
  readonly location?: string;
};

type EventOf<Kind extends ArenaEvent["kind"]> = Extract<ArenaEvent, { kind: Kind }>;

type EventLines = {
  readonly [Kind in ArenaEvent["kind"]]: (
    event: EventOf<Kind>,
    nameOf: NameOf,
    languageOf: LanguageOf,
  ) => string;
};

const EVENT_LINES: EventLines = {
  [EVENT_KINDS.moved]: (event, nameOf) =>
    uiText(EN.events.moved, {
      actor: nameOf(event.actorId),
      direction: event.direction,
      x: event.to.x,
      y: event.to.y,
    }),
  [EVENT_KINDS.moveBlocked]: (event, nameOf) =>
    uiText(EN.events.moveBlocked, {
      actor: nameOf(event.actorId),
      direction: event.direction,
      reason: EN.blockReasons[event.reason],
      x: event.cell.x,
      y: event.cell.y,
    }),
  [EVENT_KINDS.trapTriggered]: (event, nameOf) =>
    uiText(EN.events.trapTriggered, {
      actor: nameOf(event.actorId),
      x: event.cell.x,
      y: event.cell.y,
      damage: event.damage,
      health: event.health,
    }),
  [EVENT_KINDS.attacked]: (event, nameOf) =>
    uiText(EN.events.attacked, {
      actor: nameOf(event.actorId),
      target: nameOf(event.targetId),
      damage: event.damage,
      health: event.health,
    }),
  [EVENT_KINDS.attackRejected]: (event, nameOf) =>
    uiText(EN.events.attackRejected, {
      actor: nameOf(event.actorId),
      target: nameOf(event.targetId),
      reason: EN.rejectionReasons[event.reason],
    }),
  [EVENT_KINDS.defeated]: (event, nameOf) =>
    uiText(EN.events.defeated, { actor: nameOf(event.actorId) }),
  [EVENT_KINDS.waited]: (event, nameOf) =>
    uiText(EN.events.waited, { actor: nameOf(event.actorId) }),
  [EVENT_KINDS.actionInvalid]: (event, nameOf, languageOf) =>
    uiText(EN.events.actionInvalid, {
      actor: nameOf(event.actorId),
      problem: describeDiagnostic(event.diagnostic, languageOf(event.actorId)).recovery,
    }),
  [EVENT_KINDS.faulted]: (event, nameOf, languageOf) =>
    uiText(EN.events.faulted, {
      actor: nameOf(event.actorId),
      title: describeDiagnostic(event.diagnostic, languageOf(event.actorId)).title,
    }),
};

const NO_LANGUAGE: LanguageOf = () => undefined;

type EventLine = (event: ArenaEvent, nameOf: NameOf, languageOf: LanguageOf) => string;

export function describeEvent(
  event: ArenaEvent,
  nameOf: NameOf,
  languageOf: LanguageOf = NO_LANGUAGE,
): string {
  return (EVENT_LINES[event.kind] as EventLine)(event, nameOf, languageOf);
}

export function describeDiagnostic(diagnostic: Diagnostic, language?: LanguageId): DiagnosticText {
  const copy = {
    ...EN.diagnostics[diagnostic.kind],
    ...copyFor(language)?.diagnostics[diagnostic.kind],
  };
  const recovery =
    diagnostic.kind === DIAGNOSTIC_KINDS.invalidResult
      ? problemText(diagnostic.detail, copy.recovery)
      : copy.recovery;
  const location =
    diagnostic.line === undefined
      ? {}
      : { location: uiText(EN.location, { line: diagnostic.line }) };
  return { title: copy.title, explanation: copy.explanation, recovery, ...location };
}

export function describeLook(appearance: Appearance): string {
  if (appearance.fallback) {
    return EN.look.fallback;
  }
  const { look } = EN;
  const values = {
    palette: look.palettes[appearance.paletteId],
    silhouette: look.silhouettes[appearance.silhouette],
    eyes: look.eyes[appearance.eyes],
    mouth: look.mouths[appearance.mouth],
    accessory: look.accessories[appearance.accessory],
  };
  return uiText(appearance.accessory === NO_ACCESSORY ? look.plain : look.accessorized, values);
}

export function describeActor(actor: PresentedActor): string {
  const { position, label, health, maxHealth, expression } = actor;
  const base = uiText(EN.board.actor, {
    label,
    x: position.x,
    y: position.y,
    health,
    maxHealth,
    expression: EN.expressions[expression],
  });
  return base + (STATUS_NOTES[actor.status] ?? "");
}

export function describeHighlight(cell: Coordinates): string {
  return uiText(EN.board.highlight, { x: cell.x, y: cell.y });
}

export function describeChallengeVerdict(verdict: ChallengeVerdict): string {
  return EN.challengeReasons[verdict.reason];
}

export function describeDuelVerdict(
  verdict: DuelVerdict,
  playerId: string,
  nameOf: NameOf,
): string {
  const copy = EN.duelReasons[verdict.reason];
  const template = verdict.winnerId === playerId ? copy.player : copy.other;
  return uiText(template, {
    winner: verdict.winnerId === undefined ? "" : nameOf(verdict.winnerId),
  });
}

function problemText(detail: string, fallback: string): string {
  return Object.hasOwn(EN.resultProblems, detail)
    ? EN.resultProblems[detail as ResultProblem]
    : fallback;
}

export function uiText(
  template: string,
  values: Readonly<Record<string, string | number>> = {},
): string {
  return template.replace(/\{(\w+)\}/g, (placeholder, name: string) =>
    String(values[name] ?? placeholder),
  );
}
export function languageName(language: LanguageId): string {
  return copyFor(language)?.name ?? language;
}

export function logLine(line: string, language: LanguageId | undefined): string {
  return uiText(copyFor(language)?.logLine ?? EN.log.console, { line });
}

export function languageOfCombatants(combatants: readonly Combatant[]): LanguageOf {
  const languages = new Map(combatants.map((combatant) => [combatant.actorId, combatant.language]));
  return (actorId) => languages.get(actorId);
}

function copyFor(language: LanguageId | undefined): LanguageCopy | undefined {
  return language !== undefined && Object.hasOwn(EN.languageCopy, language)
    ? EN.languageCopy[language as KnownLanguage]
    : undefined;
}
