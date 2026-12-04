# Standards checker

`pnpm standards [path...]` reports measurable violations of `docs/standards/core.md` and the owner rule in `AGENTS.md`. It reads `src` and `scripts` when no path is given (a spec folder can be named, and gets the size and shape rules), prints one `file:line rule message` per violation, and exits non-zero when it prints any. It is not part of `pnpm quality` yet, because the current code fails it.

The checker is production code under `scripts/standards` and must pass itself. `specs/scripts/standards/repository.spec.ts` runs it over its own folder.

## Parser

TypeScript 7 has no JavaScript compiler API, so the checker parses with `oxc-parser` (already a dev dependency). It returns an ESTree-shaped tree with character offsets and a comment list. The checker never evaluates the code it reads.

## Model

| Class | Folder | Owns |
| --- | --- | --- |
| `SourceFile`, `SourceText` | `syntax` | A path and its text; whether it is a spec; parsing into a `ParsedFile`. A parse error throws. `SourceText` holds the characters and the offset of each line start, and answers a line number by binary search. |
| `ParsedFile` | `syntax` | One parsed file: its path, its node queries (functions, classes, module members, any `NodeKinds`), line counts, and creating a `Violation` at a node (`violation`). |
| `SyntaxNode` | `syntax` | One tree node: span, text and flag parts, named members, children, descendants, and descendants that stop at a scope boundary. With `RawValue` and `NodePart`, the only code that touches the raw tree shape. |
| `NodePart` | `syntax` | The name of one child or property of a node (`BODY`, `PARAMS`, `STATIC`, and so on). Rules never write a raw tree key. |
| `Span`, `RawValue` | `syntax` | Offsets with containment, enclosing, and equality; the node-or-array wrapper over a raw value. |
| `NodeKinds` | `syntax/kinds` | A set of node types with `contains` and `plus`, and the shared sets (`FUNCTION`, `CLASS`, `CALL`, `MEMBER`, and so on) as named instances. A set that one class decides on is a private static member of that class (`CommentBan`, `ElseKeyword`, `StatementMeasure`, `NamespaceBan`, `RenderingProof`, and so on). |
| `ClassMembers`, `ClassState`, `ClassHeritage`, `ErrorSubclass`, `ClassName`, `Unwrapped`, `ExecutableNode` | `syntax`, `syntax/classes` | The members of one class (all, static, instance fields, constructors, whether any instance behaviour); whether it holds instance state; whether it specializes a parent or is exempt (implements an interface, is abstract, extends an abstract class of the same file, or is an error subclass that passes data to its parent); the name of a class declaration or the variable bound to a class expression; the node under parentheses, type assertions, and non-null marks; the command and control statements. |
| `FunctionReturns` | `syntax/function` | The values a function returns: the argument of each return statement, or the expression body of an arrow function. |
| `ModuleMember`, `ModuleValues` | `syntax/module` | One top-level statement: whether it is exported, whether it executes, and the functions and constants it declares, including a default-exported value. |
| `Place`, `Violation`, `Violations` | `report` | A file and line; a place with a finding; the first-class collection that merges, orders, and formats them. |
| `Rule` | `rules` | Interface: `check(file: ParsedFile): Violations`. Every rule implements it, including `FolderLimit`. |
| `Measure`, `Counted`, `Bound`, `Limit` | `rules/limit` | A measure counts one thing per subject node (`counts(file)`, with its `unit`) and knows no limit. A `Counted` is a node and its amount. A `Bound` is a rule id and a maximum. `Limit` is the `Rule` that reports every `Counted` its `Bound` does not allow. The numeric limits are written once, in `Rules.standard`. The four measures are in `rules/measures`. |
| `Rules`, `ProductionOnly` | `rules` | The rule list (`standard`, `with`) and the decorator that skips a rule for spec files. |
| `RuntimeBuiltins` | `rules` | Answers, by reflection over the checker's own runtime, whether a name is a global or a method of a built-in prototype. |
| `Folders`, `FolderLimit` | `rules/folder` | The size of each scanned folder on disk and which scanned file leads it; the rule that reports an oversized folder once. |
| `HookBinding`, `HookCalls` | `rules/hook` | The hook rule and the policy that decides which calls a hook may make. |
| `FreeFunction`, `RawConstant`, `ModuleStatement`, `NamespaceBan`, `SpecLocation` | `rules/module` | The module-level rules. |
| `StaticOnlyClass`, `StatelessClass`, `StaticHelper`, `NamedConstructor`, `ErrorBoundaryHook` | `rules/class` | The class shape rules, the named-constructor test, and the one React exception to the static-helper rule. |
| `FunctionMap`, `LookupMap`, `MessageChain`, `NestedTernary` | `rules/smell` | The shape rules. |
| `FluentChain` | `rules/smell` | Whether a member or call expression is a fluent builder chain rooted at an injected `Database`. |
| `InjectedDatabases` | `syntax/classes` | The names of the class fields and constructor parameters typed `Database` in one file. |
| `LiteralTables`, `TableLiteral`, `TableNames`, `ChainDots` | `rules/smell` | The helpers: where literal tables are bound and which names refer to them; the object or `Map` literal a table node holds; the chain dot count. |
| `AllowlistDocument`, `JsonRecord` | `allowlist/document` | Read `allowlist.json` against its exact shape: four sections, each with exactly its keys, all text, every pattern a valid regular expression. Any other shape throws with the path of the field. |
| `Allowlist`, `ReactAllowances`, `Allowance`, `AllowedName`, `Placements`, `EntryPoints`, `Tables` | `allowlist` | Answer whether a declared function is an allowed component or hook, whether a path is an entry point, and whether a declared constant is an allowed table declaration. `Placements` holds the entry points and the tables. |
| `Proof`, `RenderingProof`, `HookProof`, `HookCall`, `TableProof` | `allowlist/proof` | The evidence an allowlisted name needs: a component returns JSX, a hook calls a hook, a table is a `sqliteTable(...)` call. |
| `Checker`, `ProjectFiles`, `StandardsCli` | root | Run the rules over every source file; find and read `.ts`, `.tsx`, `.mts`, `.cts`, `.js`, and `.jsx` files and count the source files on disk in each scanned folder; skip `node_modules` and any `guest` folder, whose `.js` files are program text for the sandbox, imported as raw text, and never run on the host; print the report and return the exit code. |

`check.ts` is the entry file: it reads the allowlist, runs `StandardsCli`, and sets the exit code.

## Rules

| Rule id | Violation |
| --- | --- |
| `else` | Any `else` branch (including `else if`). Reported at the else branch. |
| `comment` | Any line or block comment. |
| `statement-count` | A function, method, arrow function, or component with more than 5 executable statements. |
| `parameter-count` | A function with more than 3 parameters (a destructured parameter counts as one; a rest parameter counts as one). |
| `nesting` | A control structure inside another control structure of the same function. |
| `nested-ternary` | A conditional expression inside another conditional expression. |
| `class-length` | A class spanning more than 50 lines, from the `class` line to the closing brace. |
| `field-count` | A class with more than 2 instance fields. |
| `folder-size` | A folder holding more than 10 source files on disk. Reported once, as `folder:1`. |
| `spec-location` | A `.spec.ts` or `.spec.tsx` file outside the top-level `specs` folder. Reported at line 1. |
| `free-function` | A module-level function that is not an allowlisted exported component or hook. |
| `raw-constant` | A module-level variable or default export that is not a function and not a class, and not an allowlisted table declaration or entry point default export. |
| `module-statement` | A module-level statement that executes code, outside an allowlisted entry point. |
| `namespace` | A `namespace` declaration. |
| `static-only-class` | A class with no instance behaviour. |
| `stateless-class` | A class with instance behaviour but no instance state, that does not implement an interface, is not abstract, and does not extend an abstract class of its own file or an error class that passes data. |
| `static-helper` | A static member of a class that is not a named constructor, a named instance, or a private readonly non-function constant. |
| `function-map` | A module-level, default-exported, or field-held object literal with a function value. |
| `lookup-map` | An object or `Map` literal table read by a computed key or by `.get`, directly, through a name bound to it, or through one alias; and a field bound to a `Map` literal. |
| `message-chain` | A member chain that navigates more than one dot through objects. |
| `hook-logic` | Branching, awaiting, or a call that is not a hook or an instance method inside an exported hook. |

Spec files (a path starting with `specs/` and ending `.spec.ts` or `.spec.tsx`; a file elsewhere is production code and reported by `spec-location`) are checked by the size and shape rules only: `else`, `comment`, `statement-count`, `parameter-count`, `nesting`, `nested-ternary`, `class-length`, `field-count`, and `folder-size`. The module, hook, and smell rules wrap in `ProductionOnly`, because specs hold owner-approved helpers.

### Definitions

- **Executable statement.** Any of these nodes found in a function body, at any depth, without entering a nested function or class body: expression, variable declaration, return, if, for, for-in, for-of, while, do-while, switch, try, throw, break, continue, labelled statement, debugger, with, nested function declaration, nested class declaration. A variable declaration in a `for` head is part of the loop, not a statement. Blocks, empty statements, `case` labels, and type-only declarations do not count. A function whose body is one expression counts one.
- **Nesting.** Control structures are if, for, for-in, for-of, while, do-while, switch, and try. One that lies inside the span of another control structure of the same function is nested. An `else if` lies inside the first `if`, so a chain reports both `else` and `nesting`.
- **Nested ternary.** A conditional expression whose span lies inside another conditional expression, in any position (test, consequent, or alternate).
- **Instance field.** A non-static property or accessor declaration in a class body, plus every constructor parameter property.
- **Free function.** A function declaration, or a variable initialised with an arrow function or function expression, or a default-exported function, at module level, exported or not. A class method is not a free function. An exported function is exempt only when the allowlist entry matches its path and name and the function proves what the name claims: a component returns a JSX element or fragment (as a return value or an expression body, not in a nested function), and a hook contains a call of a function named `use` followed by a capital letter (or a member call such as `React.useState`).
- **Raw constant.** A module-level `const`, `let`, or `var`, exported or not, whose initialiser is neither a function nor a class expression, and any default-exported expression that is neither a function, a class, a type, nor a bare identifier. Object, array, primitive, regular expression, call-result, and `new` initialisers are raw. A module-level instance is raw: the value belongs to one class as a `static readonly` member, or to the class that owns it when several classes share it. Type aliases and interfaces are not constants.
- **Module statement.** A top-level expression statement, control structure, throw, break, continue, labelled statement, debugger, or with statement. An IIFE, a call, and a property assignment (`o.f = () => 1`) are expression statements. Imports, exports, and declarations are not. A file whose path matches the `entryPoints` entry in the allowlist may hold them.
- **Namespace.** A TypeScript declaration of kind `namespace`. An ambient `declare module "x"` is not reported.
- **Instance behaviour.** An instance method, accessor, or abstract method other than the constructor, or an instance field whose value is a function. A constructor and data fields are not behaviour.
- **Static-only class.** A class with no instance behaviour. A class that extends another inherits its behaviour and is exempt when it declares no static member (an error subclass, for example) or when every static member is a field holding a named instance of itself (a vocabulary term such as `static readonly PUBLIC = new Visibility("public")` over `VocabularyTerm`). A class of static methods, static arrow fields, static constants, a constructor beside data fields, or static fields with an `extends` clause that are not named instances of the class is reported. An empty class that extends nothing is reported.
- **Stateless class.** A non-abstract class that has instance behaviour, no instance state (a constructor parameter, or an instance field that is not a literal constant or has no initialiser), does not implement an interface, and does not extend an abstract class of its own file or an error class passing data. It is a function bag or a renamed function in instance form.
- **Static helper.** A static member that is none of: a static method whose every returned value is `new` of its own class (a named constructor); a static field whose value is `new` of its own class (a named instance); a private (`private` or `#name`) `readonly` static field whose value is not a function. A static block, a static arrow field, a public static constant, a private static method, and a static method returning anything else are reported.
- **Error boundary hook.** React reads `static getDerivedStateFromError` from a class component, so `static-helper` accepts that one method name on a class whose parent is named `Component`. The name on any other class, and any other static on a `Component` subclass, is still reported.
- **Function map.** An object literal, also under parentheses or a type assertion, that is a module-level initialiser, a default export, or the value of a field, and that has at least one property whose value is a function or a method.
- **Lookup map.** A table is an object literal with at least one property, or `new Map([...])` with an array literal of entries (under parentheses or a type assertion). A computed access (`t[k]`) or a `.get(k)` call is reported when its object is a table, or a name bound to a table (a field, a variable, a member named like one), or a name bound to such a name (one alias hop). A field bound to a `Map` literal is reported where it is declared. Empty objects, maps built from data, and tables written by key are not tables.
- **Table declaration.** A module-level `const` whose initialiser is a call of a function named `sqliteTable`, in a file whose path matches the `tables` entry of the allowlist (`src/server/db/schema/*.ts`). It is exempt from `raw-constant`. The same call elsewhere, and any other constant in those files, is reported. A Drizzle table is declarative data that `drizzle-kit` finds by importing the module and reading its exports, so it cannot be a class member.
- **Entry point default export.** A default-exported value (for example `export default new Composition().application()`) in a file whose path matches the `entryPoints` entry is exempt from `raw-constant`. Named constants in that file are reported. The `entryPoints` entry names `src/server/entry/worker.ts` so the Worker entry may hold its one instance.
- **Message chain.** For a member or call expression, the number of dots (member accesses) along its object spine, minus the free dots. Free dots are: a computed access (`x[k]`); `.length`; the first dot after `this` or `super`; the first dot after a capitalised identifier (a class or namespace) or a global of the runtime (`process`, `Object`, `Math`). A dot on the result of a call counts, so `o.getCustomer().getAddress().getCity()` is reported. The chain is reported when more than 1 dot remains, once, at the outermost expression that has more than 1. Arguments are not part of the spine. A fluent builder chain rooted at an injected `Database` counts as one dot in total (see below).
- **Injected Database chain.** A member or call expression whose spine is `root.a(...).b(...)...` where every link after the root is a method call, and the root is `this.name` with `name` a class field or constructor parameter property typed `Database` (a type reference of that name) in the same file, or an identifier that is a constructor parameter typed `Database`. The whole chain counts as one dot, so `this.database.select(x).from(y).where(z)` passes. A property read inside the chain (`this.database.query.users.findMany()`), a chain from a field of another type, a chain from a method parameter, and a property read after the chain still count as before.
- **Hook logic.** Inside an exported function whose name matches the hook entry, any if, switch, loop, try, conditional, logical, binary, or optional-chain expression, any `await`, and any call that is not a hook call and not a method on an instance. A method call counts as a call on an instance unless the method name exists on a built-in prototype (`Array`, `String`, `Object`, `Map`, `Set`, `Promise`, `Number`, `Function`, read by reflection) or the receiver is an identifier that is a global of the runtime. Calls inside callbacks count. `new X()` is not a call. This cannot prove a hook is a thin binding, but it flags every branch and every call that is not a hook or an instance method.

Known gaps: wrappers such as `memo(...)` or `forwardRef(...)` are exported constants, so `raw-constant` reports them. Aliases of aliases and tables passed through parameters are not followed. A hook declared under a name that does not start with `use`, or not exported, is not checked as a hook; it is a free function. Instance versus static-method receivers cannot be told apart without types, so a call on a receiver that is not a global is accepted.

Not measured; covered by independent review: abbreviations and stutter in names, magic strings and numbers, `return null`, getter-only classes with behaviour, `switch` and `if` chains on a type code, tables built by `Object.freeze`, assigned in a constructor, or read with `Reflect.get`, an anonymous class whose named constructor builds another type, dense single statements, and components that wrap logic in returned JSX. The checker is a partial gate: a clean run does not replace review against `docs/standards/core.md`.

## Allowlist

`scripts/standards/allowlist/allowlist.json` is the one reviewed file. It has four entries:

- `components`: a path pattern and a name pattern. Exported React function components, in `.tsx` files, with capitalised names, that render JSX.
- `hooks`: exported hooks named `use*`, in `.ts` or `.tsx` files, that call a hook.
- `entryPoints`: a path pattern for the files that must run code when Node or the browser loads them (`scripts/*/check.ts`, `scripts/*/report.ts`, `scripts/*/record.ts`, `src/main.tsx`, the sandbox worker, and `src/server/entry/worker.ts`). They may execute module statements and default-export one instance.
- `tables`: a path pattern for the files that may hold Drizzle table declarations (`src/server/db/schema/*.ts`). A declaration is exempt only when it proves the claim: its initialiser calls `sqliteTable`.

Only an exported function matching a `components` or `hooks` entry is exempt from `free-function`. Shape combinators and response shapes are not exempt. Adding an entry needs owner review.

## Test order

Each rule has a spec with a small violating source and a compliant one, written and run to a failing result before the class exists.

## Post-task hook

`.kiro/hooks/standards-review-after-task.json` holds two `PostTaskExec` hooks. The command hook runs `pnpm standards` on the `src` and `scripts` `.ts` and `.tsx` files that changed since `HEAD` (modified and untracked, not deleted), and does nothing when none changed. Names are read with `-z` and handed over with `xargs -0`, so a name with spaces or glob characters stays one argument. The folder-size rule reads the source files on disk in the folder of each named file, not only the named files, so a folder that grows past ten files is reported when any one of its files changes. The agent hook tells the orchestrator not to mark the task complete until the check is clean and an agent other than the author has reviewed the diff against `docs/standards/core.md` and the Owner rule.

Kiro documents no way for a `PostTaskExec` hook to block completion. Only `PreToolUse` and the prompt-submit trigger are documented as blocking, and the hook tool lists exit code 2 as blocking for `PreTaskExec` as well. The agent hook is therefore an instruction, not enforcement. `specs/scripts/standards/standards-hook.spec.ts` checks the hook file.
