# Core Engineering Standards

> Code is for **humans first**, computers second. This document is the supreme authority — it overrides all other standards files without exception.

---

## Goal

Create code that is extremely readable, highly maintainable, transparent, testable, and composed of small, cohesive abstractions with no code smells.

---

## Interpretation Rule

These standards must be interpreted by intent, not loophole. Mechanical compliance is not compliance.

A rule is violated whenever satisfying it literally makes the code less readable, less cohesive, more procedural, more indirect, harder to test, harder to change, or less transparent.

When rules appear to conflict, choose the design that best preserves correctness, reader understanding, domain ownership, low coupling, and the smallest necessary structure.

---

## The Golden Rule: Clean OO, Functional Where Appropriate

Production code must be organized as cohesive object-oriented models or clear functional compositions.

1. **No procedural code in disguise** — moving logic into a class, static method, helper, utility, manager, runner, coordinator, or service does not make it compliant.
2. **OO must model behavior** — logic belongs with the object, value type, collection, policy, gateway, or adapter that owns the concept.
3. **Functional code must be explicit** — use pure transformations, immutable data flow, explicit inputs, explicit outputs, and isolated side effects.
4. **No hidden workflows** — pipelines that hide I/O, mutation, orchestration, logging, event publication, or business decisions are not automatically functional.
5. **SOLID everywhere** — SRP and DIP are non-negotiable, but abstractions must reduce coupling or clarify domain behavior; ceremony is not design.

---

## Principles of Simple Design

A design is simple only if it satisfies these rules, in order:

1. **Passes meaningful tests** — correct, verifiable, and behavior-focused
2. **Zero linter warnings** — warnings are blocking, not advisory
3. **Reveals intention** — names and structure make purpose obvious
4. **No duplication** — each piece of knowledge has one authoritative home
5. **Fewest elements** — after the first four rules hold, delete what does not serve them

---

## General Principles

- **Express intent clearly** — if it is not obvious, rewrite it
- **Self-documenting code only** — no comments in code; design explanations belong in documentation
- **Small because cohesive** — small methods/classes are required, but scattering one responsibility is forbidden
- **KISS and YAGNI** — avoid ceremony, speculative abstractions, and framework-shaped overdesign
- **No Test-Only Production Code** — NEVER add logic, fields, constructors, or visibility modifiers to production code solely to support tests. If behavior is untestable through public APIs, redesign the code or the test strategy.
- **No Unsolicited In-Memory Implementations** — NEVER write in-memory implementations, stubs, or fake storage (e.g., `InMemoryDatabase`, `MockStore`) unless explicitly instructed by the user. These often provide false confidence and redundant complexity.
- **No Environment-Based Branching** — Production code must be environment-blind. It must NEVER change behavior by checking the environment name (e.g., `if (env === 'production')` or `if (isTest)`). If behavior varies between environments, control it via explicit configuration, feature flags, or dependency injection.
- **Boy Scout Rule** — leave code cleaner; surface specific cleanup proposals when scope is uncertain
- **Tell, Don't Ask** — behavior belongs inside the object that owns the decision
- **Be consistent** — use one vocabulary, one convention, one authoritative home per concept
- **Encapsulate boundaries** — API, persistence, messaging, filesystem, time, randomness, and network concerns stay at explicit edges
- **Avoid hidden state** — dependencies, state changes, and side effects must be explicit
- **Prefer positive, flat control flow** — avoid negative conditionals, nesting, and branching clutter
- **Use dependency injection deliberately** — inject real boundaries or policies, not needless indirection
- **Externalize messages, regex patterns, constants, and config with clear domain ownership**
- **Separate multithreading code and document thread-safety assumptions**
- **Standardize special characters**

---

## Clean Code Standards

### Architecture Shape

- Domain logic lives on cohesive types with clear responsibilities, not function bags or anemic DTOs.
- Cross-cutting concerns belong in small collaborators such as policies, builders, gateways, adapters, and validators.
- Runtime wiring may use readable containers such as `runtimeState` or `applicationContext`, but not service-locator dumping grounds.
- DTOs are allowed only at boundaries: API, persistence, messages, and third-party contracts. Map them into domain models before business rules.

### Naming — No Abbreviations

- Use full, readable identifiers: `runtimeState`, `dispatchContext`, `paymentAttemptId`, `mergedRequestOptions`.
- Forbidden: `rt`, `ctx`, `req`, `init`, `h`, `ac`, `n`, `out`, unless it is an unambiguous standard term such as `url` or clearly scoped `headers`.
- Leading underscores are only for true private fields. For unused test parameters, use a full name plus `void name`.

### Naming — Vocabulary

- Names must reveal what something is, why it exists, and how it is used.
- Class names are nouns; method names are verbs.
- Avoid disinformation, noise words, encoded types/scope, and inconsistent synonyms.
- Use one word per concept; do not mix `fetch`, `retrieve`, and `get` for the same operation.
- Names must be honest: do not promise guarantees the code does not enforce.

### Naming — Modules, Paths, and Files

- **No stutter** — When a package, folder, or parent type already fixes scope, file basenames and type names must not repeat that same scope token without adding a **new** idea (e.g. `integration/read.store.ts`, not `integration/integration-read.store.ts`; `dead-letter/read.repository.ts`, not `dead-letter/dead-letter-read.repository.ts`).
- **Domain over vague mechanism** — Prefer vocabulary that answers what failed, what moves, or what is read (dead letter, dispatch, webhook delivery, time-to-delivery) over generic buckets (`operations`, `utils`, `common`, `helpers`) unless the review records a precise glossary for that bucket.
- **Technology tokens** — Do not decorate every identifier with the same stack label when the package or module already implies it (e.g. a Prisma-only persistence package must not prefix every filename with `prisma-`). Reserve such a token for the rare case where two implementations coexist and the label is the disambiguator.
- **Stack prefixes on types (`Prisma…`, `InMemory…`, …)** — Use on a class or type name **only** when it is one of **several explicit implementations** of the **same named port** (interface or abstract contract) **and** the prefix is the **shortest** label that disambiguates which implementation the reader is looking at. When the port has a **single** persistence or adapter implementation in the codebase you are editing, **omit** the stack from the type name; the package, module path, and constructor already disclose the technology. That multi-implementation case is **uncommon**; the default is domain-readable names without stack trivia.

### Methods

- Do one thing at one level of abstraction.
- Production methods are limited to 5 executable lines; dense expressions, long chains, nested lambdas, and compressed branching violate the rule even within 5 lines.
- Use the Stepdown Rule: high-level orchestration first, detail below.
- Commands change state; queries answer questions. Never mix them.
- Query methods must not mutate, perform I/O, cache invisibly, log business events, or trigger side effects.
- Maximum 3 parameters; prefer 0–2. Parameter objects must be cohesive, not disguised long parameter lists.
- Prefer exceptions over error codes.

### Classes

- Classes are limited to 50 lines because they are cohesive, not because responsibility was scattered.
- Each class has one reason to change, meaningful behavior, high cohesion, and a stable interface.
- One-method classes, wrappers, middlemen, and tiny abstractions are allowed only for real domain concepts, policies, adapters, or extension points.
- Do not return `null`; use a null object, throw, or return an explicit Optional/Result.
- Do not pass `null` unless the API contract explicitly allows it.

### No Magic Strings or Scattered Literals

- All repeated or semantically important strings and numbers (HTTP methods, header names, error messages, status codes, domain labels, MIME types, etc.) must have a **single authoritative home** — a `constants` module, domain value types, or enums — then imported everywhere.
- Do not create dumping-ground constants files or meaningless constants.
- Prefer enums, value objects, policy objects, or domain-specific constants over generic string/number exports.
- Tests: reuse production constants where assertions must stay in sync; put test-only literals (URLs, fixtures, timeouts) in shared test fixture files rather than scattering raw values.
- Exception: the canonical definitions file necessarily contains each literal at least once.

---

## SOLID Principles

- **SRP** — one reason to change
- **OCP** — open for extension, closed for modification
- **LSP** — subtypes must be substitutable without altering correctness
- **ISP** — prefer focused interfaces over large general-purpose ones
- **DIP** — depend on abstractions, not concretions; introduce abstractions only when they clarify policy, isolate a boundary, reduce coupling, or support real variation

---

## Object-Oriented Design Principles

- **Encapsulation** — data and behavior belong together; never expose state so callers can make decisions the object should own
- **High Cohesion, Loose Coupling** — modules depend only through stable abstractions
- **Law of Demeter** — talk only to immediate collaborators; moving chains into helpers does not fix the violation
- **Composition over Inheritance** — inherit only for genuine is-a relationships where LSP holds
- **Program to Interfaces, Not Implementations** — use the most abstract appropriate type without creating speculative ports
- **Favor Immutability** — immutable value objects are preferred where state change is not required

---

## Object Calisthenics

These rules enforce good OO design. Violations are code smells requiring correction.

1. **One level of indentation per method** — extract nested logic
2. **No `else` keyword** — use guard clauses or better domain placement; guard-clause clutter is still a smell
3. **Wrap primitives and strings with domain meaning** — value objects must validate, format, compare, or protect meaning; boxed primitives are not enough
4. **First-class collections** — collection classes contain only the collection and behavior operating on it
5. **One dot per line** — message chains violate Demeter, including chains hidden in helpers
6. **Do not abbreviate** — long names signal a concept that may need redesign
7. **Keep all entities small** — classes ≤ 50 lines; packages/modules/folders ≤ 10 files unless a clear domain split is documented
8. **No more than two instance variables per class** — decompose by responsibility
9. **No getters, setters, or properties for decision-making** — expose values only at boundaries, for rendering, persistence, serialization, or when the value itself is the object’s purpose

---

## No Compliance Theatre

The following are non-compliant even if they satisfy a literal rule:

- A class that is only a renamed function
- Static helpers, utilities, managers, or services that hide procedural code
- A service owning behavior that belongs on a domain object
- An interface with one implementation and no real boundary or variation
- A value object that only exposes the primitive it wraps
- A constants file that centralizes literals without domain ownership
- A test that increases coverage without increasing behavioral confidence
- Dependency injection that only adds indirection
- A strategy, policy, factory, or builder that exists only to dodge a switch, parameter limit, line limit, or naming rule
- A context/request object that hides unrelated dependencies or parameters
- Splitting one responsibility across many tiny classes or files

---

## Code Smells — Identify and Remove

- **Long Method** — extract until each method does one thing clearly
- **Large Class** — split by responsibility
- **Primitive Obsession** — replace domain primitives with value objects
- **Long Parameter List** — introduce cohesive parameter objects
- **Data Clumps** — extract a domain concept
- **Alternative Classes with Different Interfaces** — unify the contract
- **Switch Statements / Type Codes** — prefer domain placement, polymorphism, state, specification, or explicit decision tables; fake strategies and lookup-map switches do not count
- **Temporary Field** — extract local state or a separate object
- **Refused Bequest** — prefer composition
- **Divergent Change / Shotgun Surgery** — centralize the concept that changes
- **Parallel Inheritance Hierarchies** — merge or eliminate
- **Data Class / Anemic Model** — move behavior to the data owner
- **Lazy Class / Middle Man** — remove indirection that adds no value
- **Duplicated Code** — extract the single authoritative version, including conceptual duplication
- **Dead Code** — delete immediately
- **Speculative Generality** — remove abstractions added just in case
- **Feature Envy / Inappropriate Intimacy** — move behavior and break coupling
- **Message Chains** — apply Demeter at the source
- **Magic Numbers / Magic Literals** — replace with owned domain constants/value types

---

## Comments — Absolutely None

**There must be no comments anywhere in code. No exceptions.**

If a comment feels necessary, rename, extract, redesign, or move the explanation to an explicit documentation file.

Tests are living documentation of behavior. Documentation files explain architecture, design intent, migration notes, and operational decisions.

---

## Test Design

- Tests must increase confidence, not just coverage.
- **No Logic Mirroring** — NEVER re-implement or copy production logic into a test to derive an expected result. Expected values must be static literals or independently derived from the domain requirement.
- **No Unsolicited In-Memory Backing Stores** — NEVER build elaborate in-memory implementations of backing stores (DB, Blob, etc.) for unit testing. They lead to false confidence and serve no purpose unless explicitly requested.
- **Consented Test Helpers** — Test helpers and utilities must be clearly designated (e.g., in a `tests/helpers` directory) and require explicit user consent to be created.
- **Coverage workarounds are forbidden**: never use inline ignore comments (`istanbul ignore`, etc.), lower thresholds, or exclude production files to bypass coverage requirements.
- Test observable behavior, important decisions, edge cases, failure modes, and integration contracts.
- Tests must be small, specific, isolated, fast, independent, repeatable, and readable.
- Write unit tests for every new public behavior.
- Maximum 3 assertions per test; do not hide many behaviors inside one opaque assertion.
- Use Arrange-Act-Assert.
- Extract shared setup only when it improves readability.
- Prefer explicit mocks; do not over-specify collaborator choreography unless it is the behavior.
- For new APIs, add an integration test covering the controller + service + repository slice.
- Remove tests that verify only trivial getters, constants, framework annotations, or implementation mirrors.
- Add at least one negative test per API and one regression test per bug fix.

---

## Cross-Functional Requirements

### Error Handling

- Use domain-specific custom exceptions without creating exception-class noise.
- Externalize user-facing messages.
- Maintain an error-code mapping: internal log message + translation key.
- Never swallow exceptions; propagate or log with full context.
- Validate special characters for frontend constraints.

### Logging

- Log business events, not technical noise.
- Use structured `INFO`, `WARN`, and `ERROR` entries appropriately.
- Do not log secrets, credentials, tokens, raw payloads containing sensitive data, or unmasked PII.
- Centralize log message constants with domain ownership.

### Security

- No hardcoded secrets, URLs, credentials, or sensitive config.
- Resolve sensitive config through environment variables or a dedicated config service.
- Implement PII masking and tokenization.
- Do not execute direct or indirect commands that delete files/directories or kill processes.

### Dependency and Version Management

- Stay on latest stable runtimes, frameworks, and libraries.
- Major upgrades are encouraged but must include migration notes and updated project instructions when commands, assumptions, or APIs change.
- Remove unused dependencies promptly.
- Add CVE remediation notes in changelogs.

### Performance

- Avoid premature micro-optimization unless profiled.
- Analyze complexity; replace nested-loop lookups with indexed `O(n+m)` flows.
- Batch deletes and updates in a single transaction.

### Internationalization and Localization

- Use translation keys in exceptions and validations; frontend resolves localized text.
- Keep a consolidated base locale file with language-specific overrides.
- Propagate base-locale updates to all existing locales.
- Handle special characters consistently.

### Architectural Smells

- **Rigidity** — small changes cause cascades
- **Fragility** — one change breaks unrelated behavior
- **Immobility** — useful parts cannot be reused because they are entangled

---

## Review Standard

During review, ask:

1. Can a new maintainer understand this without explanation?
2. Does each behavior live with the concept that owns it?
3. Would a small business change touch only a small, obvious place?
4. Are abstractions reducing complexity rather than adding ceremony?
5. Do tests prove behavior rather than implementation?
6. Are side effects explicit and isolated?
7. Are names precise, consistent, and honest?
8. Is this simpler than the reasonable alternatives?

If any answer is no, redesign is required even if individual checklist rules appear satisfied.
