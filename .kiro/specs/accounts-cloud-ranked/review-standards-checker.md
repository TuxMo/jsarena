# Review: standards checker (`scripts/standards/`, its specs, and the post-task hook)

**Verdict: FAIL.** The checker passes itself and its specs are sound, but it misses most of the code shapes the owner rejected, and its own source breaks the owner rule that it claims to enforce. Both are blocking.

Scope read in full: `docs/standards/core.md`, the Owner rule in `AGENTS.md`, `.kiro/steering/engineering.md`, `docs/standards-checker.md`, all 32 files in `scripts/standards/`, all 24 files in `specs/scripts/standards/`, and `.kiro/hooks/standards-review-after-task.json`.

## `pnpm standards scripts/standards` output

```
$ node scripts/standards/check.ts scripts/standards
(no violations printed, exit 0)
```

For information, `pnpm standards specs/scripts/standards` exits 1 with four findings in the specs. They are a statement-count in `parsed-file.spec.ts:6`, a raw-constant in `raw-value.spec.ts:4`, and a free-function and a statement-count in `syntax-node.spec.ts:6` and `:9`. Specs are not in the default scan, so this is not a gate failure. It does show that the `describe` callbacks and module-level helpers in specs are exempt only because they are not scanned.

I also fed 36 small snippets through `Checker.standard(...)` in memory, without writing any file. The false negatives below come from that run.

## Findings, ranked

### Blocking: false negatives (the checker approves code the owner rejected)

1. **Class instances are exempt from `raw-constant`**, `module-member.ts:10,28-32`. `CLASS_OWNED` treats `NewExpression` and `ClassExpression` as owned by a class. As a result `export const table = new Map([...])`, `export const lookup = new Object({a: 1})`, and any `export const x = new Foo()` pass. Docs line "An instance of a class (`new X(...)`) is owned by that class" is the loophole. This is a raw exported constant and a lookup-map by another spelling. Confirmed by run.
2. **Static-only classes pass**, with no rule for them. `export class Util { static a() {...} static b() {...} }` yields no finding. This is the "static-helper class" that `core.md` (No Compliance Theatre) and the Owner rule forbid by name. `FieldMeasure` explicitly ignores static members. Confirmed. This is the most likely way a rejected function bag gets back in.
3. **Namespaces pass**, `module-member.ts:34-46`. `export namespace Util { export function a() {} }` yields no finding, because `moduleMembers()` looks only at top-level declarations and never descends into `TSModuleDeclaration`. Confirmed. The same blind spot hides functions in `declare module` blocks, `export enum`, and any function or constant inside a top-level block or `if`.
4. **IIFEs and other module-level executable statements pass**, `parsed-file.ts:37-39`. `(() => {...})();`, `setTimeout(() => {...})` and `o.f = () => 1` are `ExpressionStatement`s at module level. `ModuleMember` only inspects variable and function declarations. Nothing flags module-level code that is not a class. `scripts/standards/check.ts:5-8` itself is such a statement and passes. Confirmed by run.
5. **`export default <object or class>` passes**, `module-member.ts:35`. `export default { a() { return 1 } }` and `export default class { static a() {} }` produce no finding. `declarations()` returns `members("declaration")`, which is not a `VariableDeclaration`, so `valuesOf` returns nothing. Default-exported functions are caught; default-exported objects are not. Confirmed.
6. **Functions assigned to object properties and exported object literals only partly caught.** `export const api = { a() {}, b: () => 2 }` is flagged, but only as `raw-constant`, so wrapping it in `new Object(...)` (finding 1) or `export default` (finding 5) removes the finding. `o.f = () => 1` is not flagged (finding 4); the finding on `o` in the run came from `const o = {}`.
7. **The allowlist exempts by name shape, not by being a component or hook**, `allowlist.json:2-3`, `allowlist.ts:22-24`. Any exported function named with a capital in a `.tsx` file is permitted, for example `export function Helper(x) { return x + 1 }`. Any exported `use*` function in `.ts` or `.tsx` is a permitted "hook". Nothing checks that a component returns JSX or that a hook calls a React hook. Static-helper logic can be placed under such a name. Confirmed by reading; the specs assert only the name pattern (`allowlist.spec.ts:10-26`).
8. **`hook-logic` list is easy to evade**, `hook-binding.ts:9-21`, `transform-names.ts:3-16`. Transformation calls are an allowlist of 13 names. `toSorted`, `toReversed`, `reverse`, `trim`, `startsWith`, `Object.entries`, `Object.fromEntries`, spread-and-destructure transforms, optional chaining, `await`, and template-literal logic all pass. Hooks not exported, or declared under a different name, are skipped (`hook-binding.ts:38-44`; the spec at `hook-binding.spec.ts:50-52` asserts this). The docs say "best effort", which is honest, but the rule cannot support the owner rule "a decision or transformation inside a hook is a violation".
9. **Nothing detects the other `core.md` smells.** Not measured: lookup-map type codes (`{a:1,b:2}[k]`), message chains (`this.a.b.c.d()`), nested ternaries, abbreviated names (`ctx`, `req`), stutter in names, `static` blocks, anemic or getter-only classes. The docs list lookup maps, chains, and naming as "Known gaps", so this is disclosed. Because the owner rejected exactly these, the checker should be described as a partial gate wherever it is cited as the standards check, including the hook prompt (finding 18).
10. **Ten files per folder is checked on the wrong set in the hook**, `.kiro/hooks/standards-review-after-task.json:10` with `folder-limit.ts:9-13`. `FolderLimit` counts only the paths it is given. The hook passes only changed files, so a folder that grows to 11 files is never reported unless 11 files changed together. Likely (the logic is clear from the code; not run in a hook).

### Blocking: the checker's own source breaks the rule it enforces

11. **Module-level raw constants in the checker**, owner rule "no raw exported constants a class should own" and `core.md` "Externalize … constants with clear domain ownership".
    - `syntax/kinds.ts:3-51` exports six `NodeKinds` instances (`FUNCTIONS`, `CLASSES`, `COMMENTS`, `SCOPES`, `CONTROLS`, `STATEMENTS`) as raw module exports. The file is a bag of constants with no owning class.
    - `module-member.ts:10` has `const CLASS_OWNED`.
    - `hook-binding.ts:9-21` has `const BRANCHING`.
    All pass only because of finding 1. They should be `static readonly` members of a class that owns the concept.
12. **Duplicated knowledge in `kinds.ts` and `hook-binding.ts`**, `core.md` rule 4 of Simple Design. `FunctionDeclaration/FunctionExpression/ArrowFunctionExpression` are listed in `FUNCTIONS`, `SCOPES`, and partly `STATEMENTS`. All of `CONTROLS` is repeated inside `STATEMENTS` (`kinds.ts:20-50`). `BRANCHING` (`hook-binding.ts:9-21`) repeats `CONTROLS` plus three expression kinds. A change to one set must be made in up to three places.
13. **Stringly-typed tree access leaks the ESTree shape everywhere**, `core.md` primitive obsession and the claim in the docs that `SyntaxNode` "is the only place that touches the raw tree shape". Rules call `members("body")`, `members("params")`, `members("alternate")`, `members("declaration")`, `members("init")`, `members("left")`, `members("declarations")`, `nameOf("id")`, `nameOf("property")` and `is("PropertyDefinition", "AccessorProperty")`. Node type names and property keys appear as scattered magic strings in `else-keyword.ts:10`, `field-measure.ts:14,24,28-29`, `statement-measure.ts:15,23,28`, `module-member.ts:13,35,43-49`, `parsed-file.ts:38`, `hook-binding.ts:56,62`. `field-measure.ts:24` compares `member.text("static") !== "true"`, a boolean read as a string. The raw shape is known to about eight classes, not one.

### Major: design smells by reading `core.md`

14. **`TransformNames` is a renamed array**, `rules/module/transform-names.ts:1-21`. It owns one list and one `includes`. It is instantiated per call in `hook-binding.ts:62` (`new TransformNames()`), so it is also a hidden allocation in a loop. Per "No Compliance Theatre" this is a lookup list wrapped in a class; it should be a `static readonly` set on the rule that uses it, or a real value object that decides "is this a transformation call".
15. **`FolderLimit` does not implement `Rule`**, `folder-limit.ts:5-19`, `checker.ts:7-24`. It has `check(paths: string[])` where every other rule has `check(file: ParsedFile)`. The `Checker` therefore holds two unrelated check paths. This is "Alternative Classes with Different Interfaces". It also duplicates the `id` and `limit` fields that `Measure` already models.
16. **`Measure` and `Limit` split one decision across three classes**, `measure.ts:4-10`, `limit.ts:15-24`. `Limit` asks the measure for `limit`, `id`, `subjects`, `of`, and `describe`, then makes the comparison itself (Tell, Don't Ask). `Measure.of(node, file)` forces `file` on four measures that ignore it (`parameter-measure.ts:13`, `statement-measure.ts:14`, `field-measure.ts:13`). The numeric limits (`50`, `2`, `3`, `5`, `10`) are repeated as literals in each class and again in `docs/standards-checker.md`.
17. **Naming collisions and inconsistent vocabulary**, `core.md` "one word per concept". `report` means "create a `Violation`" in `ParsedFile.report` (`parsed-file.ts:46`) and "format as text" in `Violations.report` (`violations.ts:24`). `Violations.describe()` returns a `string[]` and is public mostly for specs, while `Violation.describe()` returns a string. `Allowlist.permits` and `Allowlist.isHook` overlap: `FreeFunction` and `HookBinding` each ask `Allowlist` a question and decide.
18. **Hook command is not shell-safe**, `.kiro/hooks/standards-review-after-task.json:10`. `pnpm standards $files` expands unquoted, so a path with spaces or glob characters is split or expanded. Filenames come from `git diff` and `git ls-files`, so the exposure is low (a developer's own tree), but the pattern `$files` is the one the security guidance says to avoid. A repository with no commit fails on `git diff … HEAD`. The agent hook is a prompt, not enforcement, which the docs state plainly.
19. **Unvalidated JSON at a trust boundary**, `allowlist.ts:19`. `JSON.parse(...) as AllowlistEntries` trusts the file shape; a missing key throws a `TypeError` far from the cause, and a bad regex throws from `new RegExp` in `allowed-name.ts:11-12`. The file is owner-reviewed, so the risk is a confusing failure, not an attack.
20. **`ProjectFiles.pathsUnder` reads the whole tree before filtering**, `project-files.ts:23-29`, `:19`. `readdirSync(..., { recursive: true })` descends into `node_modules`, `.wrangler`, and `dist` and only then drops them with the regex. Slow on a real checkout; also `isFolder` is tested twice (lines 25 and 28). Likely; not timed.
21. **Quadratic work**, `source-file.ts:21`. `lineOf` slices and splits the text from the start for every violation, and every rule re-walks the whole tree (`parsed-file.ts:51-53`). Fine for the current size; will grow with the repo. No profile was taken, so this is possible, not confirmed.

### Minor

22. **Docs drift**, `docs/standards-checker.md` Model table. It omits `FolderLimit`, `TransformNames`, and `RawValue`, all of which exist. The table says `SyntaxNode` is the only class that touches the raw shape, but `RawValue` also does, and `field-measure.ts:24` reads raw keys through `text("static")`.
23. **Missing specs for modules with behavior**, `AGENTS.md` "every module with behavior has its own spec". No `allowed-name.spec.ts`, `node-kinds.spec.ts`, or `violation.spec.ts` (the last is covered inside `violations.spec.ts:8-13`; the first two only indirectly). `export default function useX` is not specified in `hook-binding.spec.ts`.
24. **Tests assert config text, not behavior**, `standards-hook.spec.ts:17-35`. They match regexes against the hook JSON. This is a reasonable drift guard, but it will pass on a hook that does nothing useful, as findings 10 and 18 show. `check.spec.ts:10-30` mutates `process.argv`, `cwd`, and `exitCode` globally; it restores them, so it is safe but order-sensitive.
25. **`Violation.compareTo` uses `||` on a number**, `violation.ts:25`. Correct, but `0 || x` is the kind of dense expression `core.md` warns about. Cosmetic.

### What holds up

- No comments, no `else`, no abbreviations of note, no dead code found. Every class is under 50 lines with two or fewer fields. Methods stay within five statements, and `pnpm standards scripts/standards` confirms this mechanically.
- Specs follow Arrange-Act-Assert, keep to three or fewer assertions per test, never start a name with "should", and use static literals rather than mirrored logic. `rules.spec.ts:57-59` and `limit.spec.ts:10-15` give real behavioral confidence.
- Folder sizes are within 10 files (largest: `syntax/` with 8, `rules/` with 7).

## Priority fix list

1. Close findings 1-5 (new-expression exemption, static-only classes, namespaces, module-level statements, default-exported objects and classes). Without them the checker does not enforce the owner rule.
2. Move the module constants in finding 11 into owning classes, then remove the `NewExpression` exemption so the checker checks itself honestly.
3. Pass the full folder set to the folder rule from the hook, or document that it runs only in `pnpm standards` without arguments (finding 10).
4. Tighten the allowlist check (finding 7) so a component must return JSX and a hook must be a thin binding.
5. Reduce the stringly-typed tree access (finding 13) and the duplicated kind sets (finding 12).

---

# Second review

Date: 2026-05-01 (read-only re-review; only this file was edited). Reviewer did not write the code.

**Verdict: FAIL.** The first review's blocking false negatives (1 to 6, 10) and the checker's own raw constants (11) are fixed, and the checker is much stronger. Three problems remain blocking. A function bag still passes in three spellings (static arrow fields, a class with one instance method plus statics, a class with a constructor plus statics). The three "kind family" classes are compliance theatre as written. And the checker's exemption of field-only static holders exists to make that theatre pass.

Scope: `docs/standards/core.md`, the Owner rule in `AGENTS.md`, `.kiro/steering/engineering.md`, `docs/standards-checker.md`, the first review, all 54 files in `scripts/standards/` (incl. `allowlist.json`), all 46 specs in `specs/scripts/standards/`, and the hook file. I did not run the spec suite or `pnpm quality`.

## `pnpm standards scripts/standards specs/scripts/standards`

```
$ node scripts/standards/check.ts scripts/standards specs/scripts/standards
(no output, exit 0)
```

The four spec findings from the first review are gone. The folder limit holds (largest folder: `allowlist/` with 10 files, exactly at the limit).

## 1. Status of each first-review finding

| # | Finding | Status | Evidence |
| --- | --- | --- | --- |
| 1 | `new X()` exempt from `raw-constant` | Fixed | `module-member.ts:25-31` exempts only functions and classes. Probe: `export const t = new Map(...)`, `new Object(...)`, `new Proxy` all report `raw-constant`. |
| 2 | Static-only classes pass | Partly fixed | Pure static-method classes, static blocks, `#private` statics, abstract, async and getter statics, decorated and default-exported ones are reported (`static-only-class.ts:21-25`). Three spellings still pass, see N1 to N3. |
| 3 | Namespaces pass | Mostly fixed | `namespace` and `declare namespace` reported by `NamespaceBan`. Functions in `declare global` or enum bodies are not examined (enums hold no functions; harmless). |
| 4 | IIFE and module-level statements | Fixed | New `ModuleStatement`. Probe: IIFE, `o.f = ...`, top-level `await`, `globalThis.x = 1`, `module.exports = ...`, functions in `if` and `try` blocks all report `module-statement`. `check.ts` is allowlisted as an entry point. |
| 5 | `export default` object or class | Fixed | `module-values.ts:46-49`. `export default {a(){}}` reports `raw-constant` and `function-map`; default class with statics reports `static-only-class`; default arrays and calls report `raw-constant`. |
| 6 | Functions on object properties | Fixed | `FunctionMap` reports module-level, default and static object literals with function values. Not covered: an instance field holding such an object (`f = { g(){} }`). Minor. |
| 7 | Allowlist exempts by name shape | Partly fixed | A component must now contain JSX (`rendering-proof.ts:7`) and a hook must call a hook (`hook-proof.ts`, `hook-call.ts`). The JSX test is "any JSX descendant", so `function Helper(x){ const e = <div/>; return x + 1 }` in a `.tsx` file passes. A hook is still held to `hook-logic`, which is a real backstop. |
| 8 | `hook-logic` allowlist of 13 names | Fixed | The name list is replaced by "any call that is not a hook or an instance method", with built-in prototype methods read by reflection (`runtime-builtins.ts`). Probe: `toSorted`, `Object.entries`, `trim`, ternaries, and non-exported hooks (now `free-function`) are all caught. Residual: a call on any non-global receiver is accepted, e.g. `policy.decide(x)`. The docs disclose this. |
| 9 | Other smells not detected | Partly fixed | New: `nested-ternary`, `message-chain`, `lookup-map`, `function-map`. Still not measured: abbreviations, stutter, anemic or getter-only classes, switch type codes, `Map`-based lookup tables, chains through element access or local aliases (probe: `x['a']['b']['c']` and `const y = x.a; ...` pass). The docs say so. |
| 10 | Folder limit on changed files only | Fixed | `ProjectFiles.folders` counts source files on disk per folder (`project-files.ts:21-31`); the hook doc and `folder-limit.ts` agree. |
| 11 | Raw module constants in the checker | Fixed in form, see section 2 | `kinds.ts` and the module-level constants are gone. The sets are now `static readonly` members of three classes. Whether that is real ownership is judged below. |
| 12 | Duplicated kind lists | Fixed | Sets are composed with `plus` (`declaration-kinds.ts:11-12`, `expression-kinds.ts:19-22`, `statement-kinds.ts:11-14,31-32`). Each type name appears once. |
| 13 | Stringly-typed tree access | Mostly fixed | `NodePart` and `RawValue` exist; `grep 'members("\|nameOf("\|flag("\|text("'` over `scripts/standards` finds no raw key. Node type names are confined to the `kinds/` folder. |
| 14 | `TransformNames` renamed array | Fixed | Class removed; `HookCalls` decides. |
| 15 | `FolderLimit` not a `Rule` | Fixed | `folder-limit.ts:8` `implements Rule`; `Checker` appends it (`checker.ts:16`). |
| 16 | `Measure` / `Limit` split | Not fixed | `measure.ts` is still a six-member interface that `Limit` interrogates for `limit`, `id`, `subjects`, `of`, `describe` (`limit.ts:18-24`). `of(node, file)` still carries an unused `file` for some measures. Numeric limits remain in each measure and in the docs. |
| 17 | Vocabulary collisions | Not fixed | `ParsedFile.report` (creates a `Violation`, `parsed-file.ts:42`) vs `Violations.report` (formats). `Violations.describe()` returns `string[]`, `Violation.describe()` a string. |
| 18 | Hook command not shell-safe | Fixed | `-z` name lists into `xargs -0 sh -c '... "$@"'`, no-op on empty input; `standards-hook.spec.ts` runs it against a throwaway repository with a stub `pnpm`. Residual: `git diff ... HEAD` fails in a repository with no commit. Negligible. |
| 19 | Unvalidated allowlist JSON | Not fixed | `allowlist.ts:19` still `JSON.parse(...) as AllowlistEntries`; `allowed-name.ts` still builds `new RegExp` from raw strings. |
| 20 | `pathsUnder` reads whole tree | Not fixed | `project-files.ts:40-45` still uses `readdirSync(..., { recursive: true })` and filters only `node_modules` afterward. Matters if someone passes a root like `.`. Likely, not timed. |
| 21 | Quadratic `lineOf` | Not fixed | `source-file.ts` `lineOf` still slices and splits from offset 0 per violation. Possible concern only. |
| 22 | Docs drift | Fixed | The Model table now lists `FolderLimit`, `RawValue`, `HookCalls`, and the smell rules. One new inaccuracy: see N7. |
| 23 | Missing specs | Partly fixed | `node-kinds.spec.ts` added. Still no spec file for `allowed-name.ts`, `violation.ts` (covered inside `violations.spec.ts`), `module-values.ts`, `class-tables.ts`, `chain-dots.ts`, `react-allowances.ts`; they are exercised through their callers. `AGENTS.md` says every module with behavior has its own spec. |
| 24 | Hook spec asserts text | Fixed | The hook command is now run end to end in a temporary repository. The agent prompt is still only text-matched, which is unavoidable. |
| 25 | `||` on a number in `compareTo` | Fixed | `Violation.compareTo` delegates to `Place.compareTo`. |

## 2. The kind family classes and the field-only holder exemption

`StatementKinds`, `ExpressionKinds` and `DeclarationKinds` (`scripts/standards/syntax/kinds/`) are never instantiated and never use `this`. Each declares only `static readonly` members of type `NodeKinds`. They `extends NodeKinds`, but they add no constructor, no override and no instance member, and no caller depends on a `StatementKinds` being a `NodeKinds`. Nothing in the repo does `new StatementKinds`. The docs state the reason: "`StatementKinds`, `ExpressionKinds`, and `DeclarationKinds` extend it and hold the named sets as static members", and "A class of static fields only is a value holder. The standard sets of node kinds are such holders, and extend `NodeKinds`, which has instance behavior."

My assessment: **compliance theatre. Not compliant.**

- `extends NodeKinds` is not an is-a relationship. LSP is vacuous because no instance exists. Its purpose is the one the task states: Biome's `noStaticOnlyClass` skips classes that have an `extends` clause (my stdin run of Biome was inconclusive, since it reported only a formatting message, so I rely on the documented behaviour of the rule). `core.md` lists "a strategy, policy, factory, or builder that exists only to dodge a switch, parameter limit, line limit, or naming rule" as non-compliant, and "Interpretation Rule: a rule is violated whenever satisfying it literally makes the code less cohesive or more indirect". This is the same trick applied to a lint rule.
- The checker's own `StaticOnlyClass` rule then writes an exception for this exact shape ("at least one static method or static block"; field-only classes pass). The exception is derived from the author's own code. It leaves open a field-only static holder for any author: `export class Consts { static readonly URL = "x"; static readonly TABLE = [1, 2]; }` passes, and so does the same class with `extends SomeBase`. Probe results confirm it.
- The three classes have no single owned concept. They group node types by file name ("statements", "expressions", "declarations"), not by a domain concept with behavior. `DeclarationKinds` holds `FUNCTIONS`, `CLASSES`, `TYPES`, `EXPORTS`, `FIELDS`, `METHODS`, `NAMESPACE`, `PARAMETER_PROPERTY`. That is "a constants file that centralizes literals without domain ownership", written as a class. `NodeKinds` also carries a static `COMMENTS` that only `CommentBan` needs, and the subclasses inherit it by accident.
- The Owner rule bans "raw exported constants a class should own". The sets are owned by a class only in the sense that they live inside one. The class that should own `CONTROLS` is whatever decides about control structures (`NestedControl`, `StatementMeasure`). The class that owns `JSX` is `RenderingProof`.

What is genuinely fine: `NodeKinds` itself (immutable, `contains`, `plus`; one field), and `static readonly` constants inside a class that has behavior and uses them (`ModuleValues.REFERENCES`, `SourceFile.SPEC`, `ProjectFiles.SOURCE`). The Owner rule explicitly allows those.

### Compliant design

1. Delete `StatementKinds`, `ExpressionKinds`, `DeclarationKinds`, and the static `COMMENTS` on `NodeKinds`.
2. Give each named set to the class that decides on it, as a `private static readonly NodeKinds`. Examples: `CommentBan` owns `["Line","Block"]`; `NestedControl` and `StatementMeasure` own `CONTROLS`; `RenderingProof` owns `JSX`; `NestedTernary` owns `CONDITIONAL`; `ModuleValues` owns the default-export and reference kinds.
3. A set used by several classes becomes a named concept with its own class and its own test, for example `class FunctionNodes extends NodeKinds { constructor() { super([...]) } }` used as a real instance, or better, a question on `SyntaxNode` (Tell, Don't Ask): `node.isFunction()`, `node.isControl()`, `node.isClass()`. `SyntaxNode` is already documented as the one owner of the raw tree shape, so it is the honest home for "what kinds of node are functions". That removes the cross-file `DeclarationKinds.FUNCTIONS.contains(node)` queries and the stringly composition by `plus` across files.
4. Make the checker honest. Report a class that has no instance members, no constructor and no behavior, whether or not it has static methods and whether or not it has an `extends` clause, unless it is an abstract base. A class of only static fields is a constants file. Remove the sentence in `docs/standards-checker.md` that blesses it. Then the checker flags the existing three families until they are rewritten, which is the correct outcome.

## 3. False-negative search

I ran 150 snippets through `Checker.standard(...)` in memory via a throwaway script in `/tmp` (the script is deleted; no repo file written). They covered the style shapes from the first review (new-expression constants, static bags, namespaces, IIFEs, default exports, property assignment, allowlist name shapes, hook transformations) plus new ones: getters-only classes, `Object.freeze` constants, enums, `as const` and `satisfies`, `export =`, re-exports, top-level await, decorators, constructor-plus-static classes, static arrow fields, class expressions, destructured and multi-declarator exports, and parenthesized lookups.

Caught correctly, and now fixed relative to the first review: every exported `new X()`, `Object.freeze(...)`, `as const`, `satisfies`, tagged template, `Symbol`, regex, call, ternary, destructured and `let` constant (`raw-constant`); static-method bags in every spelling tried; namespaces; all module-level statements and top-level await; default-exported object, class, array, call, arrow; component without JSX; fake hooks; `memo(...)`.

Still passing, and I judge wrong:

- **N1. Static arrow-field bags pass.** `export class C { static readonly a = (x:number) => x; static readonly b = (x:number) => x * 2; }` and `static a = function(){}` report nothing. `StaticOnlyClass` looks for static methods, and `FunctionMap` looks only at object literals. This is the first review's finding 2 in a different spelling, and it is the cheapest bypass. **Confirmed.**
- **N2. One instance method plus statics passes.** `export class W { run(x){ return W.a(x) + W.b(x) } private static a(){...} private static b(){...} static c(){...} }` reports nothing. This is the "class with one public method that just calls a free-ish static" shape. A class with a constructor plus statics (`private constructor(){}` with `static a()`, `static b()`) also passes. The rule demands that every member be static. **Confirmed.**
- **N3. Field-only static holders and holders that `extends` pass.** `export class C extends B { static readonly URL = "x"; static readonly TABLE = [1,2]; }` and the same without `extends` report nothing (see section 2). A static `Map` table with no methods passes. `static readonly T = {a: 1}` with no method passes unless it is indexed in the same file. **Confirmed.**
- **N4. Parenthesized and aliased lookup maps pass.** `({a:1,b:2})[k]` and `const t = {a:1}; return t[k]` report nothing; only the bare `{a:1}[k]` is reported. `static readonly T = {...}; const t = C.T; t[k]` passes. A static `Map` with `.get(k)` is not a finding. The Owner rule names lookup-map type codes. **Confirmed.**
- **N5. Fake component passes the JSX proof.** Any JSX node anywhere in the function satisfies it, even one that is assigned and unused, while the function returns something else. **Confirmed**, low risk.
- **N6. Minor shapes.** `export =` with an object (no finding); `export enum` and `export const enum` carrying data (no finding; `core.md` itself prefers enums for domain labels, so I do not rank this); `declare module` and `declare global` bodies; getter-only and anemic classes (`class D { constructor(public a, public b) {} }`), explicitly not measured; chains through element access or local aliases; abbreviated names (`ctx`, `req`); stutter; instance-field function maps. These are documented gaps and I list them only for completeness.

False positives: none seen in this run, which is also covered by the clean self-check.

## 4. New findings

- **N7. Docs bless the exemption.** `docs/standards-checker.md`, Static-only class definition: "A class of static fields only is a value holder. The standard sets of node kinds are such holders". The checker's rule is shaped to the author's code. A reader cannot tell what shape is forbidden and what is allowed, because the definition was written to fit.
- **N8. Same-owner constants hide in a class of statics inside rules.** `ModuleValues.REFERENCES` composes `DeclarationKinds.OWNED.plus(ExpressionKinds.IDENTIFIER)` at class load, which couples the module to two holder classes. When the holders are dissolved (section 2), this and similar `plus` compositions need an owner. This is a cleanup note, not a defect.
- **N9. Coverage of the guard on the guard.** `specs/scripts/standards/repository.spec.ts` proves the checker passes itself, but nothing asserts the shapes in N1 to N4 are reported. When they are fixed, add regression specs with the literal snippets from this review.

## Remaining findings, ranked

Blocking:

1. **N1** static arrow-field function bags pass `static-only-class` (confirmed).
2. **N2** a class with one instance method or a constructor plus several static helpers passes (confirmed).
3. **Section 2 / N3 / N7** the three kind-family classes are static-field-only holders extended from `NodeKinds` to dodge a Biome rule, and the checker and its docs carve out an exemption for exactly that shape. Dissolve them as proposed and make the checker flag static-field-only classes (confirmed).

Major:

4. **N4** lookup-map detection is easy to evade with parentheses, a local alias, or `Map` (confirmed).
5. **16** `Measure` and `Limit` still split one decision, six-member interface, unused `file` argument, numeric limits duplicated in code and docs (confirmed).
6. **19** unvalidated allowlist JSON at a trust boundary (confirmed; owner-reviewed file, so the effect is a confusing failure).
7. **23** missing own-spec files for `allowed-name`, `module-values`, `class-tables`, `chain-dots`, `react-allowances`, `violation` (confirmed against `AGENTS.md` "every module with behavior has its own spec").

Minor:

8. **17** `report` and `describe` mean two things each (`parsed-file.ts:42` vs `violations.ts`).
9. **20, 21** whole-tree `readdirSync` before filtering, and quadratic `lineOf` (likely, and possible; no profile taken).
10. **N5** JSX proof accepts any JSX node; **N6** documented smell gaps and `export =`; `declare global` bodies not examined.

## What is better than the first pass

The checker now reports every shape the first review demonstrated except the spellings above, passes itself with all production rules active, runs its hook end to end in a temporary repository, and no longer exempts `new` expressions. The hook command is shell safe and the folder-size rule counts files on disk. No comments, no `else`, and no oversized class or folder in `scripts/standards/`.

## Priority fix list

1. Dissolve `StatementKinds`, `ExpressionKinds`, `DeclarationKinds` and the inherited `NodeKinds.COMMENTS` (section 2, items 1 to 3).
2. Extend `StaticOnlyClass` to report: static-field-only classes; classes whose static function-valued fields outnumber or equal instance members; classes where static methods or function fields appear beside at most one instance method or a bare constructor. Delete the "value holder" sentence from the docs. Add specs using the N1 to N3 snippets.
3. Harden `LookupMap` for parentheses, one-step aliases, and `Map`/`Record` statics; or document as a known gap.
4. Close 16, 19 and 23.

---

# Third review

Date: 2026-11-14 (read-only re-review; only this file was edited). Reviewer did not write the code.

**Verdict: FAIL.** The second review's three blocking items are closed. Static arrow bags, constructor-plus-static classes, static holders (with or without `extends`), and the three kind-family holder classes are gone, and the checker reports every one of those shapes. Two blocking problems remain. First, a class of stateless instance methods passes every rule, so a function bag or renamed-function class returns by writing `new Util().a()`. Second, the checker's own code is built from that shape: `TableLiteral`, `EffectNodes` and `HookCall` hold no state and are instantiated per call, and five single-type `NodeKinds` subclasses are renamed constants.

Read in full: `docs/standards/core.md` (301 lines), the Owner rule in `AGENTS.md`, `.kiro/steering/engineering.md` (13 lines), `docs/standards-checker.md` (105 lines), both earlier reviews, all 77 files under `scripts/standards/` (including `allowlist.json`), all 72 files under `specs/scripts/standards/`, and `.kiro/hooks/standards-review-after-task.json`. I did not run the spec suite or `pnpm quality`, to avoid writing coverage output.

## `pnpm standards scripts/standards specs/scripts/standards`

```
$ node scripts/standards/check.ts scripts/standards specs/scripts/standards
(no output, exit 0)
```

For scale, plain `pnpm standards` over `src` and `scripts` prints about 1,980 findings: 751 `raw-constant`, 742 `free-function`, 286 `message-chain`, 92 `hook-logic`, 42 `lookup-map`, 29 `static-helper`, 24 `function-map`, 8 `statement-count`, 3 `static-only-class`, 2 `class-length`, and one each of `nested-ternary` and `folder-size`. Most of that sits in `src/`, so the checker is a gate for new code, not yet a pass over the repository.

## 1. Status of the Second review findings

| Finding | Status | Evidence |
| --- | --- | --- |
| N1 static arrow-field bags | Fixed | `StaticOnlyClass` now asks for instance behaviour (`class-members.ts:24-26`). Probe `static readonly a = (x)=>x` reports `static-only-class` plus two `static-helper`. Spec: `static-only-class.spec.ts` "a class of static arrow fields". |
| N2 one instance method plus statics; constructor plus statics | Fixed | Probe: instance method with `private static` helpers reports `static-helper` three times (`static-helper.ts:30-44`, a static member must be a named constructor or private non-function constant). Constructor plus statics reports `static-only-class` and `static-helper`. |
| N3 static field-only holders, with and without `extends` | Fixed | `lacksBehaviour` (`static-only-class.ts:17-23`) reports them. `specializes` exempts only a subclass with no statics. Spec has both snippets. |
| Section 2 kind-family classes | Fixed in form | `StatementKinds`, `ExpressionKinds`, `DeclarationKinds` and the inherited `COMMENTS` are gone (`grep` finds no reference in `scripts` or `specs`). Sets are now private statics of the deciding class (`CommentBan`, `ElseKeyword`, `StatementMeasure`, `RenderingProof`, ...) or the shared `*Nodes` classes. Judged in section 2 below. |
| N4 parenthesised, aliased and `Map` lookups | Fixed | Probes E14 to E17 all report `lookup-map`: static `Map` `.get`, `({a:1,b:2})[k]`, local `const t = {...}; t[k]`, and `const t = C.T; t[k]`. New evasions remain, see section 3. |
| 16 `Measure` / `Limit` split | Fixed | `Measure` is `unit` plus `counts`; `Counted.within(bound)` and `Bound.allows/finding` carry the decision; `Limit` no longer interrogates. Numeric limits are written once in `Rules.standard` (5, 3, 50, 2) plus `FolderLimit.LIMIT`. |
| 19 unvalidated allowlist JSON | Fixed | `AllowlistDocument` and `JsonRecord` check exact keys, string values, and valid patterns, and throw with the field path. Specs exist for both. |
| 23 missing own specs | Partly fixed | `allowed-name`, `module-values`, `chain-dots`, `react-allowances`, `violation`, `node-kinds` and every `*Nodes` class now have specs. Still none for `allowlist/allowance.ts` (a `permits` that combines name and proof) and `syntax/node-part.ts` (`of`). Both are exercised through callers. |
| 17 `report` / `describe` vocabulary | Fixed | `ParsedFile.violation` creates, `Violations.render()` formats, `lines()` lists. |
| 20 whole-tree `readdirSync` | Fixed | `ProjectFiles.pathsUnder` walks by hand and skips `node_modules` (`project-files.ts:42-47`). New minor: it throws `ENOENT` when a default root (`src` or `scripts`) does not exist (confirmed in a throwaway tree). |
| 21 quadratic `lineOf` | Fixed | `SourceText` precomputes line starts and binary-searches (`source-text.ts`). |
| N5 JSX proof accepts any JSX | Fixed | `RenderingProof` reads `FunctionReturns`. Probe `const e = <div/>; return x + 1` reports `free-function`. A component that wraps logic in the returned JSX still passes (finding m5). |
| N6 `export =` and gaps | Mostly fixed | `export = a` where `a` holds functions reports `raw-constant` and `function-map`. Enums carrying data, `declare global`, abbreviations and stutter are still not measured; the first two are harmless, the last two are documented. |
| N7 docs bless the holder exemption | Fixed | `docs/standards-checker.md` no longer contains the "value holder" sentence. |
| N9 regression specs for the second-review snippets | Fixed | `static-only-class.spec.ts` carries the N1 to N3 snippets. |

All the first review's items stay fixed. The hook still runs `pnpm standards` over names read with `-z` and handed to `xargs -0`, and `standards-hook.spec.ts` runs it end to end.

## 2. The new design choices

### `NodeKinds` subclasses used as instances

`FunctionNodes`, `ClassNodes`, `ControlNodes`, `FieldNodes`, `CallNodes`, `NewNodes`, `MemberNodes`, `ConditionalNodes`, `IdentifierNodes` (`syntax/kinds/`) and `ExportNodes` each do the same thing: `extends NodeKinds` and pass an array to `super`. `contains` and `plus` are inherited. None adds behaviour, state or a different contract.

My judgement is that they are named constants in class form, not new concepts. The instance use is real (an instance has state and `contains` is called on it), so this is better than the second review's static holders and does not dodge `StaticOnlyClass`. It is still the pattern `core.md` calls a renamed constant, for three reasons.

- Five of them hold one node type: `CallNodes` ("CallExpression"), `MemberNodes`, `NewNodes`, `IdentifierNodes`, `ConditionalNodes`. `new CallNodes().contains(node)` is `node.type === "CallExpression"` with an allocation. That is a renamed literal. These five are the clear case.
- `FunctionNodes`, `ClassNodes`, `ControlNodes`, `FieldNodes` and `ExportNodes` carry shared knowledge ("what a function is"), which is a real concept. They are still created with `new` at the call site 24 times (9, 3, 3, 6, 2) and discarded, usually inside a `filter` or `some` callback, so each use is a function call spelled as construction.
- In all, the checker contains 59 inline `new *Nodes()` constructions. Nothing in the design needs an instance per call.

The concept belongs on `SyntaxNode` as questions (`isFunction()`, `isClass()`, `isControl()`, `isCall()`), or the shared sets should be shared singletons. The stated reason for not doing that is false. `docs/standards-checker.md` says "`SyntaxNode` is at the 50-line class limit". I measured the class from line 7 to line 48 of `syntax-node.ts`: 42 lines (the file is 48 lines; the checker's own `ClassLengthMeasure` counts the same span). I could not reproduce 50. Even at 42, eight lines is room for two small questions, not ten. If the owner counts 50 by another method, the doc should state the method.

Two side effects. `kinds/` now holds exactly 10 files, so the next kind breaks `folder-size`. And ten `kinds/*.spec.ts` files each assert "contains exactly its own node types" about a constant (for example `call-nodes.spec.ts`), which `core.md` Test Design lists for removal ("tests that verify only trivial ... constants").

### Static-helper rule and its exemptions

The rule is the strongest part of the new design. A static member is allowed only if it is (a) a method whose every returned value is `new` of its own class, (b) a static field that is `new` of its own class, or (c) a private static non-function field. Everything else is reported, including static blocks, static arrow fields, private static methods and public static constants. Exemptions (a) and (b) are named constructors and named instances, which `core.md` and the Owner rule allow; Violations, Rules, Checker and Allowlist use them honestly. Docs, rule and specs agree.

Three defects in the exemption:

- The match is by class name text. An anonymous class has name `""`, and `new (make())()` has a callee with name `""`, so `export default class { static a(){ return new (make())(); } run(){} }` passes (probe N23). A class expression bound to a name (`const U = class { static of(){ return new U(); } }`) fails the other way, because the class has no id, so a true named constructor is reported.
- (c) allows any private static non-function value, so `private static current = 0` that a method increments is accepted: static mutable state, hidden (probe N38).
- (a) accepts a static method with any amount of logic before `return new Own(...)`, which is fine only while the 5-statement limit holds.

The rule is sound for the cases it names. It does not cover the instance spelling of the same bag (finding B1).

### `SyntaxNode` at exactly 50 lines

Not true, see above: 42 lines. If the owner meant the 50-line limit as a design constraint on `SyntaxNode`, it is not binding today.

## 3. False-negative probe

Method: a throwaway script in `/tmp/probe3` (deleted afterwards) fed 73 in-memory snippets through `Checker.standard(allowlist).check(...)`: 27 earlier shapes (E1 to E27: everything named in the first two reviews) and 46 new ones (N1 to N46), plus one real scan of a throwaway tree for file extensions. No repository file was written.

**Earlier shapes.** 25 of 27 behave as the owner would want. E20 (`x['a']['b']['c']`) and E21 (`const y = x.a; return y.b;`) pass, both documented gaps (computed access and aliases are free). E27 (`export const A = memo(...)` in `.tsx`) reports `raw-constant`, a documented false positive. Enums with data (E23) and `declare global` (E25) pass by choice.

**New evasions: 28 of 46 passed with no report.** Two of those (N28, N29: a hook calling a static or a local object's method) are the documented "any non-global receiver" rule and I do not count them. Control cases N30, N37, N41, N44, N46 passed as intended. The rest, by theme:

- Stateless instance classes (blocking, B1): N1 `class Util { a(x){...} b(x){...} c(x){...} }`; N2 `class Adder { add(a,b){ return a+b } }`; N3 `class Urls { get api(){...} get cdn(){...} }` (a constants bag as getters); N4 `class K { readonly a = 1; readonly b = 2; describe(){ return 1 } }`.
- Spec path test (M2): N5 `src/helpers.spec.ts` holding `export function`, `export const`, and a static bag reports nothing, and N6 `src/core/specs/helpers.ts` likewise.
- Lookup tables (M3): N9 `this.table = {a:1,b:2}` in the constructor, then `this.table[k]`; N10 table returned from a method (`this.codes()[k]`); N11 `Object.freeze({...})` then `t[k]`; N12 `Object.entries({...}).find`; N13 an array of tuples searched with `find`; N19 `Reflect.get(t, k)`. N20 (`Object.hasOwn(t,k) ? t[k]`) is caught.
- Type-code branching (M4): N14 a `switch` over a string code and N15 an `if` chain on the same code.
- Chains (M5): N16 `o.getCustomer().getAddress().getCity()` passes, because dots on a call result are free. N17 `this.a.b.c()` is caught.
- Hidden state and module shapes (m3): N7 `export let state: Foo | undefined;` (no initialiser), N8 `{ const x = 1; function f(){ return x } }` as a bare top-level block, N38 mutable private static, N40 an object literal of functions returned from a method.
- Unmeasured smells (m4): N21 a seven-call sequence expression in one statement, N22 a rest parameter, N25 `return null`, N26 repeated magic strings, N27 abbreviated parameters `ctx` and `req`.
- N23 (named-constructor name match), N32 (a `.tsx` component that wraps a `reduce` in JSX).

Real extension scan: `ProjectFiles` reads only `.ts` and `.tsx`. A `src/f.mts`, `.cts`, `.js` or `.jsx` holding `export function a(){}` was not read (the in-memory probe N18 reports it, so the gap is in file discovery).

False positives: none beyond E27.

## 4. Findings, ranked

### Blocking

**B1. Classes of stateless instance methods pass every rule** (confirmed, probes N1 to N4; `class-members.ts:24-26`, `static-only-class.ts:17-23`). `hasBehaviour()` is true for any instance method, accessor, or function field. A class with no fields (or only constants) whose methods never use state is the owner's rejected "renamed-function class" and function bag in its instance spelling: `export class Util { a(){} b(){} c(){} }` followed by `new Util().a()`. The same holds for a getter-only constants bag and for `readonly` data plus one method. The prior fixes close the static spellings only. A rule is available: report a non-abstract class that has no instance field and no constructor parameter property and whose instance methods and accessors never reference `this` or `super`, unless it implements an interface or extends a class (which makes it a strategy or policy; `ElseKeyword` and `RenderingProof` stay legal). A class with one method and a `readonly` constant should be reported as well. Add specs from N1 to N4.

**B2. The checker's own source is built from the shape B1 lets through** (confirmed, `core.md` "No Compliance Theatre": a class that is only a renamed function; "No procedural code in disguise").
- `rules/smell/table-literal.ts` `TableLiteral`: no instance field, three public methods that take a node, `new TableLiteral()` created 4 times (`literal-tables.ts`, six call sites counting reuse inside it). It is a bag of three functions.
- `syntax/effect-nodes.ts` `EffectNodes`: no field, one method `contains(node)`, two `new` sites. `allowlist/proof/hook-call.ts` `HookCall`: no field, one method, two sites. Both are named functions.
- `CallNodes`, `MemberNodes`, `NewNodes`, `IdentifierNodes` and `ConditionalNodes` are renamed single-type literals (section 2).
- `rules/runtime-builtins.ts` `RuntimeBuiltins` has no field and wraps globals and prototypes. It is borderline as a boundary adapter; I do not count it.
Fix with objects that hold the node (`new TableLiteral(node).isObject()`, like `Unwrapped` and `NamedConstructor`), and ask `SyntaxNode` (or a shared singleton) about kinds. B1's rule would flag `TableLiteral`, `EffectNodes` and `HookCall`, which is the right outcome and the proof the rule works.

### Major

**M1. Docs justify a design with a false measurement** (confirmed). `docs/standards-checker.md` says `SyntaxNode` is at the 50-line limit; it is 42 lines (`syntax-node.ts:7-48`). The reason given for the `*Nodes` classes does not hold.

**M2. The spec test is by path name, so naming a file disables the production rules** (confirmed, N5, N6; `source-file.ts` `SPEC = /(^|\/)specs\/|\.spec\.tsx?$/`). A file `src/anything.spec.ts` or any file under a `src/**/specs/` folder (a plausible domain word) skips all `ProductionOnly` rules: free functions, raw constants, static helpers, lookup maps, hook logic and chains. `AGENTS.md` bans specs in `src/`. Treat a path as a spec only when it starts with `specs/`, and report any `.spec.` file under `src/` or `scripts/`.

**M3. Lookup-table detection misses common spellings** (confirmed, N9 to N13, N19). The two most plausible are `Object.freeze({...})` (the usual idiom for a constant table) and building the table in a constructor (`this.table = {...}; this.table[k]`). The detector follows field declarations, declarators and one alias; it does not follow assignments, call results, `Object.freeze`/`fromEntries`, `Reflect.get`, or an array of tuples read with `find`. Close at least `Object.freeze` and the assignment spelling, and document the rest.

**M4. Switch and if-chain type codes are not measured** (confirmed, N14, N15). `core.md` names "Switch Statements / Type Codes". The known-gaps paragraph in the docs does not mention it. `statement-count` counts a whole `switch` as one statement, so a 20-case switch costs the same as one line. At least report a `switch` on a non-exhaustive string or number scrutinee that returns or assigns per case, or state the gap.

**M5. A chain of calls passes the message-chain rule** (confirmed, N16). `o.getCustomer().getAddress().getCity()` counts one dot, because dots on a call result are "pipeline links". That serves `a.map(f).filter(g)` but also the textbook Demeter violation, and `core.md` says moving chains into helpers does not fix it. Consider treating dots on a call result as free only when the method name exists on a built-in prototype (the `RuntimeBuiltins` reflection already exists).

### Minor

- **m1. Own tests for constants.** Ten `kinds/*.spec.ts` assert constant membership; delete the five single-type ones with the classes. `allowance.ts` and `node-part.ts` have no spec.
- **m2. Unscanned extensions.** `.mts`, `.cts`, `.js`, `.jsx` under `src` or `scripts` are never read (verified in a throwaway tree). The hook pathspec also leaves out `scripts/*.tsx`.
- **m3. Hidden state and odd module shapes.** `export let x;` without initialiser (N7), a bare top-level block holding a function (N8), `private static current = 0` mutated by a method (N38), and an object of functions returned from a method (N40) pass.
- **m4. Not measured, and not in the docs' known gaps.** Magic strings and numbers, `return null`, abbreviations, dense single statements (a sequence or `&&` chain), rest parameters counting one. The docs name only naming and getter-only classes; add the rest, or say the checker is a partial gate wherever it is cited.
- **m5. Components can wrap logic.** `export function Total(x){ return <b>{x.reduce(...)}</b>; }` passes the JSX proof. Size limits still apply.
- **m6. Named-constructor name match** (section 2): an anonymous class matches any `new (expr)()`; a named class expression is a false positive.
- **m7. Missing default root** makes `pnpm standards` throw `ENOENT` instead of skipping or reporting.
- **m8. Hook coverage.** The hook command checks only changed `src` and `scripts` files, so a changed spec is not shape-checked, and the agent hook remains an instruction that Kiro cannot enforce (documented in the docs).

## What is better than the second pass

All seven static-shape bypasses from the second review are closed, and each has a regression spec with the literal snippet. The checker still passes itself, now including `specs/scripts/standards` with the shape rules, and with every production rule active. Folder sizes are inside 10. The allowlist is parsed against its exact shape, and the JSX and hook proofs hold up under probe. Line lookup is logarithmic, the vocabulary collisions are gone, and `Measure`/`Limit` is a clean split. No comments, no `else`, and no class over its limits.

## Priority fix list

1. Add the stateless-class rule (B1) with the N1 to N4 snippets as specs, then let it report `TableLiteral`, `EffectNodes` and `HookCall`, and fix them (B2).
2. Replace the five single-type `*Nodes` classes with questions on `SyntaxNode` or shared instances; correct the 50-line claim (M1).
3. Define a spec path as one that starts with `specs/`; report `.spec.` files under `src` and `scripts` (M2).
4. Close `Object.freeze` and constructor-assigned tables, report string-code `switch` (M3, M4), and narrow the call-result exemption in message chains (M5).
5. Update the docs' known-gaps list (m4) and cover the other minors as time allows.

---

# Final verification

Date: 2026-11-14 (read-only, narrow; only this section was added). Reviewer did not write the code. I did not run the spec suite; evidence is source, specs, and live `pnpm standards` runs.

`pnpm standards scripts/standards specs/scripts/standards` exits 0 with no output.

- **B1 stateless-class: done.** `rules/class/stateless-class.ts` reports a class with behaviour and no instance state unless it implements, is abstract, or is an error subclass. A throwaway `export class Util { a(){} b(){} }` reports `stateless-class` (probe file removed). `stateless-class.spec.ts` exists.
- **B2 own stateless classes and single-type `*Nodes`: done.** `TableLiteral` and `HookCall` now take the node in their constructor. `EffectNodes` and the `*Nodes` subclasses are gone; `syntax/kinds/` holds only `node-kinds.ts`, and no reference remains in `scripts` or `specs`.
- **M1 docs: done.** `docs/standards-checker.md` no longer claims `SyntaxNode` is at the 50-line limit.
- **M2 spec location: done.** `SourceFile.SPEC = /^specs\/.+\.spec\.tsx?$/`; `SpecLocation` reports any `.spec.ts(x)` outside `specs/`. Spec: `spec-location.spec.ts`.
- **M5 call-result chains: done.** `message-chain.spec.ts:14` covers `o.getCustomer().getAddress().getCity()` as a violation. The behaviour was not re-run here.
- **Static-helper defects: done.** `static-helper.spec.ts` covers the anonymous class with `new (make())()` (line 36) and the non-readonly `private static current` (line 41).
- **Extra extensions: done.** `ProjectFiles.SOURCE` matches `ts|tsx|mts|cts|js|jsx`; docs line 38 agrees.
- **"Not measured" docs list: done.** Docs line 91 names abbreviations, stutter, magic strings, `return null`, getter-only classes, type-code `switch`/`if`, `Object.freeze`/constructor-assigned/`Reflect.get` tables, anonymous-class constructors, dense statements, and logic wrapped in JSX.

New blocking defects in these files: none found.

Non-blocking note: `syntax-node.ts` grew from 48 to 52 lines. The class itself passes `class-length`, since the checker is clean on itself.

**Verdict: PASS**
