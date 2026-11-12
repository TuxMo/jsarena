export type LanguageId = string;

export const LANGUAGES = {
  javascript: "javascript",
} as const;

export type KnownLanguage = (typeof LANGUAGES)[keyof typeof LANGUAGES];

export const DEFAULT_LANGUAGE: LanguageId = LANGUAGES.javascript;

export type Strategy = {
  readonly language: LanguageId;
  readonly source: string;
};
