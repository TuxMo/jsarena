import type {
  Accessory,
  Expression,
  EyeStyle,
  MouthStyle,
  PaletteId,
  Silhouette,
} from "../../appearance/catalog";
import type { ChallengeReason } from "../../challenges/types";
import type { DiagnosticKind, ResultProblem } from "../../contracts/decision";
import type { BlockReason, RejectionReason } from "../../contracts/event";
import type { KnownLanguage } from "../../contracts/strategy";
import type { DuelReason } from "../../engine/match/duel";
import { BYTES_PER_KIBIBYTE, DEFAULT_LIMITS } from "../../sandbox/limits";
import { type ImportProblem, STRATEGY_FILE_MAX_BYTES } from "../../storage/transfer";

const SOURCE_KIB = DEFAULT_LIMITS.sourceBytes / BYTES_PER_KIBIBYTE;

const STRATEGY_FILE_KIB = STRATEGY_FILE_MAX_BYTES / BYTES_PER_KIBIBYTE;

export type DiagnosticCopy = {
  readonly title: string;
  readonly explanation: string;
  readonly recovery: string;
};

export type LanguageCopy = {
  readonly name: string;
  readonly logLine: string;
  readonly diagnostics: Readonly<Partial<Record<DiagnosticKind, Partial<DiagnosticCopy>>>>;
};
export type VerdictCopy = { readonly player: string; readonly other: string };

export const EN = {
  diagnostics: {
    "syntax-error": {
      title: "Your code could not be read",
      explanation: "The code has a syntax error, so nothing ran.",
      recovery: "Check the marked line for a missing bracket, quote, or comma.",
    },
    "runtime-error": {
      title: "Your strategy threw an error",
      explanation: "The code started running, then hit an error.",
      recovery:
        "Read the message and the marked line. A common cause is reading a property of something that does not exist.",
    },
    "missing-entry": {
      title: "There is no decide function",
      explanation:
        "Every strategy needs a function named decide that receives the state and returns an action.",
      recovery: "Add a decide function that returns a wait action, and build from there.",
    },
    timeout: {
      title: "The strategy ran out of time",
      explanation:
        "decide() did not return before the time limit, so the monster froze. Only the monster froze: your code runs apart from the page, so the page kept working.",
      recovery:
        "Look for a loop whose condition never becomes false, or a function that never stops calling itself.",
    },
    "out-of-memory": {
      title: "The strategy ran out of memory",
      explanation: "The code tried to hold more data than a strategy is allowed.",
      recovery: "Look for a loop that keeps adding to a list or string without stopping.",
    },
    "stack-overflow": {
      title: "Too many nested calls",
      explanation: "A function kept calling itself until the call stack overflowed.",
      recovery:
        "Make sure every recursive call moves toward a case that returns without calling again.",
    },
    "unsupported-result": {
      title: "decide() must answer right away",
      explanation:
        "decide returned something that has to be waited on. Strategies answer each turn directly.",
      recovery: "Return the action directly instead of waiting for it.",
    },
    "unsupported-language": {
      title: "This language cannot play here yet",
      explanation:
        "The strategy is written in a language the arena cannot run yet, so the monster cannot move.",
      recovery: "Import a strategy written in a language the arena runs, such as JavaScript.",
    },
    "invalid-response": {
      title: "Your strategy's answer was damaged",
      explanation:
        "The answer from your code did not arrive in a form the arena accepts, so the monster stopped.",
      recovery: "Run it again. If it keeps happening, reload the page.",
    },
    "invalid-result": {
      title: "That action is not valid",
      explanation:
        "decide returned something the arena does not understand, so the monster waited this turn.",
      recovery: 'Return an object like { type: "wait" }.',
    },
    "result-too-large": {
      title: "The answer was too large",
      explanation: "decide returned far more data than an action needs.",
      recovery: "Return only { type, direction } or { type, target }.",
    },
    "source-too-large": {
      title: "Your code is too long",
      explanation: `Strategies are limited to ${SOURCE_KIB} KiB of source code.`,
      recovery: "Remove unused code to bring it under the limit.",
    },
    "runtime-unavailable": {
      title: "Your code could not start",
      explanation: "Your code could not start in this browser, so it did not run.",
      recovery:
        "Reload the page. If it keeps happening, try a current version of Chrome, Firefox, or Safari.",
    },
  } satisfies Record<DiagnosticKind, DiagnosticCopy>,
  resultProblems: {
    "no-result": "decide() returned nothing. Add a return statement with an action.",
    "not-json": "The result could not be read as an action.",
    "not-an-object": 'An action must be an object such as { type: "wait" }.',
    "unknown-type": 'type must be "move", "attack", or "wait".',
    "unknown-direction": 'direction must be "north", "east", "south", or "west".',
    "invalid-target": "target must be the ID of an enemy, such as state.enemies[0].id.",
    "unexpected-key": "Actions only accept type plus direction or target. Remove any other fields.",
  } satisfies Record<ResultProblem, string>,
  blockReasons: {
    edge: "that is the edge of the map",
    wall: "a wall is in the way",
    occupied: "another monster is standing there",
  } satisfies Record<BlockReason, string>,
  rejectionReasons: {
    unknown: "no enemy has that ID",
    self: "a monster cannot attack itself",
    defeated: "that target is already defeated",
    "not-adjacent": "that target is not adjacent. Attacks reach one step",
    ally: "that monster is on your side",
  } satisfies Record<RejectionReason, string>,
  challengeReasons: {
    "reached-exit": "Reached the exit.",
    "stepped-on-trap": "Stepped on a trap.",
    faulted: "The strategy stopped with an error.",
    "out-of-rounds": "Ran out of turns before reaching the exit.",
    "stayed-responsive": "Answered every turn in time.",
    "targets-defeated": "Defeated every enemy in reach.",
    "attack-rejected": "Wasted an attack on an enemy that was out of reach.",
    "targets-remaining": "Ran out of turns with enemies still in reach.",
    "held-back": "Held back correctly: nothing was in reach.",
    "hero-defeated": "Was defeated before the end.",
    "attacked-bystander": "Attacked a monster that was not a target.",
  } satisfies Record<ChallengeReason, string>,
  duelReasons: {
    "last-standing": {
      player: "You win as the last monster standing.",
      other: "{winner} wins as the last monster standing.",
    },
    "higher-health": {
      player: "You win on remaining health at the round limit.",
      other: "{winner} wins on remaining health at the round limit.",
    },
    "equal-health": {
      player: "Draw: equal health at the round limit.",
      other: "Draw: equal health at the round limit.",
    },
    "no-survivors": {
      player: "Draw: neither monster is still standing.",
      other: "Draw: neither monster is still standing.",
    },
  } satisfies Record<DuelReason, VerdictCopy>,
  events: {
    moved: "{actor} moved {direction} to ({x}, {y}).",
    moveBlocked: "{actor} tried to move {direction}, but {reason} at ({x}, {y}).",
    trapTriggered:
      "{actor} stepped on a trap at ({x}, {y}) and lost {damage} health ({health} left).",
    attacked: "{actor} attacked {target} for {damage} damage ({health} health left).",
    attackRejected: "{actor} tried to attack {target}, but {reason}.",
    defeated: "Defeated: {actor}.",
    waited: "{actor} waited.",
    actionInvalid:
      "{actor} returned an action the arena does not understand and waited instead. {problem}",
    faulted: "{actor} stopped. {title}.",
  },
  location: "Line {line}",
  locatedDetail: "{location}: {detail}",
  look: {
    portrait: "{name}: {look}",
    plain: "a {palette} {silhouette} with {eyes} eyes and a {mouth} mouth",
    accessorized:
      "a {palette} {silhouette} with {eyes} eyes and a {mouth} mouth, wearing {accessory}",
    fallback: "a stand-in look, because this monster was made by a different version of JS Arena",
    palettes: {
      bone: "bone-white",
      ectoplasm: "ectoplasm-green",
      pumpkin: "pumpkin-orange",
      moonlight: "moonlight-blue",
      bog: "bog-green",
      ember: "ember-red",
    } satisfies Record<PaletteId, string>,
    silhouettes: {
      skeleton: "skeleton",
      ghost: "ghost",
      blob: "blob",
      imp: "imp",
    } satisfies Record<Silhouette, string>,
    eyes: { round: "round", tall: "tall", hollow: "hollow" } satisfies Record<EyeStyle, string>,
    mouths: { grin: "grinning", fangs: "fanged", teeth: "toothy" } satisfies Record<
      MouthStyle,
      string
    >,
    accessories: {
      none: "",
      hat: "a witch hat",
      bow: "a bow",
      horns: "horns",
      stitches: "stitches",
    } satisfies Record<Accessory, string>,
  },
  board: {
    actor: "{label} at column {x}, row {y}, health {health} of {maxHealth}, looking {expression}.",
    defeated: " Defeated.",
    faulted: " Stopped by an error.",
    highlight: "Marked cell: column {x}, row {y}.",
    size: "The map is {width} columns wide and {height} rows tall.",
    cell: "column {x}, row {y}",
    cellSeparator: "; ",
    cellGroup: "{kind}: {cells}.",
    cellKinds: { exit: "Exit", trap: "Traps", wall: "Walls" },
    figure: "Arena, round {round}",
  },
  stage: {
    empty: "No turns yet. Run your strategy to see what happens.",
  },
  log: {
    notStarted: "Press Play or Next turn to watch the turns.",
    summary: "{round}: {events}",
    round: "Round {round}",
    console: "Logged: {line}",
    truncated: "later lines were dropped to stay within the log limit",
    label: "Turn log",
  },
  app: {
    brand: "JS Arena",
    navigation: "Main",
    learn: "Learn",
    battle: "Battle",
    motion: "Motion",
    motionOptions: { system: "Follow system", reduced: "Reduced", full: "Full" },
    savesOff: "Saves are off in this browser. Export your strategy to keep it.",
    footer: "Your code runs only in your browser. Results here are local and unverified.",
    promise: "Conquer the parts of JavaScript that scare you.",
    pitch:
      "Repair haunted monster strategies, watch exactly how they decide, then send your monster into the pit to fight.",
    startDebugging: "Start debugging",
    enterPit: "Enter the Monster Pit",
    noAccount: "No account needed. Your progress stays in this browser.",
    notFoundTitle: "This crypt is empty",
    notFoundBody: "There is nothing at this address.",
    home: "Back to the entrance",
    loading: "Lighting the candles…",
    gallery: "Monster gallery",
    skip: "Skip to content",
    documentTitle: "{page} · JS Arena",
    pageBroke:
      "This page ran into a problem. Your saved code is safe. Try another page or reload this one.",
    startFailed: "JS Arena could not start in this browser. Try reloading the page.",
  },
  workbench: {
    editor: "Strategy code",
    language: "Written in {language}",
    tooLong: `Strategies are limited to ${SOURCE_KIB} KiB, so that change was not made.`,
    monster: "Your monster",
    reroll: "Reroll appearance",
    undoReroll: "Undo reroll",
    restore: "Restore previous code",
    loading: "Opening your strategy…",
    stop: "Stop",
    stopped: "Stopped. Your code is unchanged.",
    failed: "Something went wrong while running your strategy. Your code is unchanged.",
    confirmReplace: "Replace my code",
    keepCode: "Keep my code",
    yourStrategy: "Your strategy",
    changeLook: "Change look",
    closeDialog: "Close",
    controls: "Run controls",
  },
  drawer: {
    label: "Details",
    results: "Results",
    problems: "Problems",
    hints: "Hints",
    api: "Player API",
    attention: "Needs attention",
    noProblems: "No problems found.",
    noResults: "Run your strategy to see the results here.",
  },
  playerApi: {
    title: "Player API",
    intro: "Each turn the arena calls decide(state) once and uses the action it returns.",
    receives: "What decide receives",
    state: [
      "state.turn: the current round, starting at 1.",
      "state.self: your id, x, y and health.",
      'state.map: width, height and cells[y][x], each "floor", "wall", "trap" or "exit".',
      "state.enemies: living enemies with id, x, y, health and distance in steps.",
      "x grows to the east and y grows to the south.",
    ],
    returns: "What it can return",
    actions: [
      '{ type: "move", direction: "north" }: Move one cell north, east, south or west.',
      '{ type: "attack", target: id }: Hit an enemy exactly one step away.',
      '{ type: "wait" }: Do nothing this turn.',
    ],
    limits: "Limits",
    limitLines: [
      "Code size: up to {sourceKiB} KiB.",
      "Thinking time: about {milliseconds} ms per turn.",
      "Memory: {memoryMiB} MiB.",
      "Returned action: up to {resultCharacters} characters of JSON.",
      "Each turn starts fresh, so variables do not carry over between turns.",
    ],
  },
  learn: {
    title: "Haunted Runtime",
    intro: "Each monster has one bug. Run it, watch what goes wrong, and fix it.",
    lessons: "Lessons",
    completed: "Completed",
    goal: "Goal",
    run: "Run",
    running: "Running your strategy…",
    progress: "Ran {done} of {total} checks…",
    summary: "Passed {passed} of {total} checks.",
    changed: "Your code changed since this run. Run it again to check it.",
    results: "Check results",
    stage: "Lesson arena",
    passed: "Passed",
    failed: "Failed",
    show: "Show {title}",
    hint: "Show a hint",
    hints: "Hints",
    revealSolution: "Reveal the solution",
    confirmSolution:
      "Replace your code with the reference solution? Your current code stays in history.",
    reset: "Reset to starter code",
    confirmReset: "Replace your code with the starter code? Your current code stays in history.",
    complete: "Lesson complete",
    tryInBattle: "Try in Battle",
    nextLesson: "Next lesson: {title}",
    position: "Lesson {position} of {total}",
    courseProgress: "{done} of {total} lessons completed",
    continue: "Continue: {title}",
    nextUp: "Next up",
    numbered: "{position}. {title}",
    previousStep: "Previous: {title}",
    nextStep: "Next: {title}",
    previousArrow: "←",
    nextArrow: "→",
    lessonList: "Show or hide the lesson list",
    lessonListButton: "Lessons",
    markCompleted: "✓",
    markCurrent: "●",
    markOpen: "○",
    fixtureLine: "{title}: {reason}",
  },
  pit: {
    title: "Monster Pit",
    stage: "Duel arena",
    intro:
      "Pick an opponent, write a strategy, and run the match. Every monster follows the same rules.",
    opponent: "Opponent",
    chosenOpponent: "Opponent: {name}",
    goal: "Be the last monster standing, or finish with more health after {rounds} rounds.",
    run: "Run match",
    running: "Playing the match…",
    progress: "Playing round {round}…",
    result: "Result",
    local: "Local result. Not verified by a server.",
    rounds: "Rounds played: {rounds}",
    health: "{name}: {health} of {maxHealth} health",
    rejected: "Rejected actions",
    noRejected: "Every action you chose was legal.",
    repeated: "{line} (×{count})",
    transferred:
      "Your strategy from {lesson} came along, with the same monster. A lesson solution solves one puzzle and may not win duels. A good next step: add an attack on an adjacent enemy.",
    export: "Export strategy",
    download: "Download strategy file",
    import: "Import strategy",
    imported: "Imported {name}.",
    you: "You",
    strategyName: "My pit strategy",
  },
  expressions: {
    neutral: "neutral",
    focused: "focused",
    confused: "confused",
    stunned: "stunned",
    joyful: "joyful",
  } satisfies Record<Expression, string>,
  gallery: {
    title: "Monster gallery",
    intro:
      "Every monster is drawn from a seed, in code, right in your browser. These are {count} fixed seeds at the size they appear in a duel.",
    rules:
      "Every monster uses the same rules: same health, same reach, same moves. Looks are only a costume.",
    expression: "Expression",
    expressionOptions: {
      neutral: "Neutral",
      focused: "Focused",
      confused: "Confused",
      stunned: "Stunned",
      joyful: "Joyful",
    } satisfies Record<Expression, string>,
    list: "Generated monsters",
    seed: "Seed {seed}",
  },
  importProblems: {
    "too-large": `That file is larger than ${STRATEGY_FILE_KIB} KiB, so it was not opened.`,
    "not-json": "That file is not valid JSON.",
    "not-a-strategy": "That file is not a JS Arena strategy.",
    "unsupported-version": "That strategy was made by a different version of JS Arena.",
    "invalid-name": "That strategy has a missing or unusual name.",
    "invalid-source": "That strategy's code is missing or too long.",
    "invalid-language": "That strategy does not say clearly which language it is written in.",
    "invalid-appearance": "That strategy's monster appearance is damaged.",
    "unsupported-language": "That strategy is written in a language this arena cannot run yet.",
    unreadable: "That file could not be read. Try choosing it again.",
  } satisfies Record<ImportProblem, string>,
  languageCopy: {
    javascript: {
      name: "JavaScript",
      logLine: "console.log: {line}",
      diagnostics: {
        "syntax-error": { explanation: "JavaScript found a syntax error, so nothing ran." },
        "runtime-error": {
          recovery:
            "Read the message and the marked line. A common cause is reading a property of something that is undefined.",
        },
        "missing-entry": {
          explanation:
            "Every strategy needs a function named decide(state) that returns an action.",
          recovery: 'Add function decide(state) { return { type: "wait" }; } and build from there.',
        },
        "out-of-memory": {
          recovery: "Look for a loop that keeps adding to an array or string without stopping.",
        },
        "unsupported-result": {
          explanation:
            "decide returned a promise. Strategies answer each turn directly, so async functions and await are not supported.",
          recovery: "Remove async and await, and return the action object directly.",
        },
      },
    },
  } satisfies Record<KnownLanguage, LanguageCopy>,
  replay: {
    controls: "Replay controls",
    restart: "Restart",
    previous: "Previous turn",
    play: "Play",
    pause: "Pause",
    next: "Next turn",
    speed: "Speed",
    speedOption: "{speed}×",
    position: "Turn {index} of {total}",
  },
} as const;
