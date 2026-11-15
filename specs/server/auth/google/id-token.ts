const encode = (value: unknown) =>
  btoa(JSON.stringify(value)).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
export function unsignedIdToken(claims: unknown): string {
  return `${encode({ alg: "none" })}.${encode(claims)}.signature`;
}
