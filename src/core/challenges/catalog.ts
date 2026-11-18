import type { LanguageId } from "../contracts/strategy";
import { ConfigurablePhantom } from "./lessons/architecture/configurable-phantom";
import { ModularWraith } from "./lessons/architecture/modular-wraith";
import { ObservableRevenant } from "./lessons/architecture/observable-revenant";
import { ProfilingBanshee } from "./lessons/architecture/profiling-banshee";
import { StatefulSpecter } from "./lessons/architecture/stateful-specter";
import { DeMorgansPoltergeist } from "./lessons/ballroom/de-morgans-poltergeist";
import { EndlessPatrol } from "./lessons/ballroom/endless-patrol";
import { LeakyLich } from "./lessons/ballroom/leaky-lich";
import { ResettingReplicant } from "./lessons/ballroom/resetting-replicant";
import { PrototypeWraith } from "./lessons/binding/prototype-wraith";
import { ThisBindingPhantom } from "./lessons/binding/this-binding-phantom";
import { BlindHunter } from "./lessons/colosseum/blind-hunter";
import { DiagonalDrifter } from "./lessons/colosseum/diagonal-drifter";
import { RecklessBerserker } from "./lessons/colosseum/reckless-berserker";
import { WallBumper } from "./lessons/colosseum/wall-bumper";
import { AbyssStalker } from "./lessons/crypt/abyss-stalker";
import { GhostOfZero } from "./lessons/crypt/ghost-of-zero";
import { LexicalSpecter } from "./lessons/crypt/lexical-specter";
import { SlipperySlime } from "./lessons/crypt/slippery-slime";
import { WanderingSkeleton } from "./lessons/crypt/wandering-skeleton";
import { AStarWraith } from "./lessons/graph/a-star-wraith";
import { BfsBanshee } from "./lessons/graph/bfs-banshee";
import { DijkstraPhantom } from "./lessons/graph/dijkstra-phantom";
import { HalfHeartedHomunculus } from "./lessons/lab/half-hearted-homunculus";
import { LooseMummy } from "./lessons/lab/loose-mummy";
import { NanBanshee } from "./lessons/lab/nan-banshee";
import { StringySpider } from "./lessons/lab/stringy-spider";
import { AlphabeticGhoul } from "./lessons/library/alphabetic-ghoul";
import { AmnesiacApparition } from "./lessons/library/amnesiac-apparition";
import { ConfusedCollector } from "./lessons/library/confused-collector";
import { MutatingMimic } from "./lessons/library/mutating-mimic";
import { AlphaBetaShade } from "./lessons/search/alpha-beta-shade";
import { ExpectimaxPhantom } from "./lessons/search/expectimax-phantom";
import { MctsLich } from "./lessons/search/mcts-lich";
import { MemoizedWraith } from "./lessons/search/memoized-wraith";
import { MinimaxImp } from "./lessons/search/minimax-imp";
import { MultiGoalRevenant } from "./lessons/search/multi-goal-revenant";
import { CounterPickWraith } from "./lessons/tournament/counter-pick-wraith";
import { EndgameTablebaseLich } from "./lessons/tournament/endgame-tablebase-lich";
import { LearningShade } from "./lessons/tournament/learning-shade";
import { MemoryPhantom } from "./lessons/tournament/memory-phantom";
import { OpeningBookPhantom } from "./lessons/tournament/opening-book-phantom";
import { TimeManagerShade } from "./lessons/tournament/time-manager-shade";
import { TournamentPhantom } from "./lessons/tournament/tournament-phantom";
import { type Track, TracksRegistry } from "./track-types";
import type { Challenge, LessonVariant } from "./types";

export type Lesson = { readonly challenge: Challenge; readonly variant: LessonVariant };
export type ChallengeList = readonly [Challenge, ...Challenge[]];

class ChallengeWing {
  readonly challenges: Challenge[];

  constructor(challenges: Challenge[]) {
    this.challenges = challenges;
  }

  static create(challenges: Challenge[]): ChallengeWing {
    return new ChallengeWing(challenges);
  }

  get all(): Challenge[] {
    return this.challenges;
  }
}

class CryptWingBuilder {
  readonly _wing: ChallengeWing;

  constructor() {
    this._wing = this.build();
  }

  private build(): ChallengeWing {
    return ChallengeWing.create([
      new WanderingSkeleton().challenge(),
      new LexicalSpecter().challenge(),
      new GhostOfZero().challenge(),
      new AbyssStalker().challenge(),
      new SlipperySlime().challenge(),
    ]);
  }

  get wing(): ChallengeWing {
    return this._wing;
  }
}

class LabWingBuilder {
  readonly _wing: ChallengeWing;

  constructor() {
    this._wing = this.build();
  }

  private build(): ChallengeWing {
    return ChallengeWing.create([
      new StringySpider().challenge(),
      new NanBanshee().challenge(),
      new LooseMummy().challenge(),
      new HalfHeartedHomunculus().challenge(),
    ]);
  }

  get wing(): ChallengeWing {
    return this._wing;
  }
}

class LibraryWingBuilder {
  readonly _wing: ChallengeWing;

  constructor() {
    this._wing = this.build();
  }

  private build(): ChallengeWing {
    return ChallengeWing.create([
      new AlphabeticGhoul().challenge(),
      new AmnesiacApparition().challenge(),
      new ConfusedCollector().challenge(),
      new MutatingMimic().challenge(),
    ]);
  }

  get wing(): ChallengeWing {
    return this._wing;
  }
}

class BallroomWingBuilder {
  readonly _wing: ChallengeWing;

  constructor() {
    this._wing = this.build();
  }

  private build(): ChallengeWing {
    return ChallengeWing.create([
      new DeMorgansPoltergeist().challenge(),
      new EndlessPatrol().challenge(),
      new ResettingReplicant().challenge(),
      new LeakyLich().challenge(),
    ]);
  }

  get wing(): ChallengeWing {
    return this._wing;
  }
}

class ColosseumWingBuilder {
  readonly _wing: ChallengeWing;

  constructor() {
    this._wing = this.build();
  }

  private build(): ChallengeWing {
    return ChallengeWing.create([
      new BlindHunter().challenge(),
      new DiagonalDrifter().challenge(),
      new RecklessBerserker().challenge(),
      new WallBumper().challenge(),
    ]);
  }

  get wing(): ChallengeWing {
    return this._wing;
  }
}

class BindingWingBuilder {
  readonly _wing: ChallengeWing;

  constructor() {
    this._wing = this.build();
  }

  private build(): ChallengeWing {
    return ChallengeWing.create([
      new ThisBindingPhantom().challenge(),
      new PrototypeWraith().challenge(),
    ]);
  }

  get wing(): ChallengeWing {
    return this._wing;
  }
}

class GraphWingBuilder {
  readonly _wing: ChallengeWing;

  constructor() {
    this._wing = this.build();
  }

  private build(): ChallengeWing {
    return ChallengeWing.create([
      new BfsBanshee().challenge(),
      new DijkstraPhantom().challenge(),
      new AStarWraith().challenge(),
    ]);
  }

  get wing(): ChallengeWing {
    return this._wing;
  }
}

class SearchWingBuilder {
  readonly _wing: ChallengeWing;

  constructor() {
    this._wing = this.build();
  }

  private build(): ChallengeWing {
    return ChallengeWing.create([
      new MultiGoalRevenant().challenge(),
      new MinimaxImp().challenge(),
      new AlphaBetaShade().challenge(),
      new ExpectimaxPhantom().challenge(),
      new MemoizedWraith().challenge(),
      new MctsLich().challenge(),
    ]);
  }

  get wing(): ChallengeWing {
    return this._wing;
  }
}

class ArchitectureWingBuilder {
  readonly _wing: ChallengeWing;

  constructor() {
    this._wing = this.build();
  }

  private build(): ChallengeWing {
    return ChallengeWing.create([
      new StatefulSpecter().challenge(),
      new ModularWraith().challenge(),
      new ConfigurablePhantom().challenge(),
      new ObservableRevenant().challenge(),
      new ProfilingBanshee().challenge(),
    ]);
  }

  get wing(): ChallengeWing {
    return this._wing;
  }
}

class TournamentWingBuilder {
  readonly _wing: ChallengeWing;

  constructor() {
    this._wing = this.build();
  }

  private build(): ChallengeWing {
    return ChallengeWing.create([
      new LearningShade().challenge(),
      new MemoryPhantom().challenge(),
      new CounterPickWraith().challenge(),
      new OpeningBookPhantom().challenge(),
      new EndgameTablebaseLich().challenge(),
      new TimeManagerShade().challenge(),
      new TournamentPhantom().challenge(),
    ]);
  }

  get wing(): ChallengeWing {
    return this._wing;
  }
}

class ChallengeCatalog {
  private readonly _wings: ChallengeWing[];

  constructor() {
    this._wings = [
      new CryptWingBuilder().wing,
      new LabWingBuilder().wing,
      new LibraryWingBuilder().wing,
      new BallroomWingBuilder().wing,
      new ColosseumWingBuilder().wing,
      new BindingWingBuilder().wing,
      new GraphWingBuilder().wing,
      new SearchWingBuilder().wing,
      new ArchitectureWingBuilder().wing,
      new TournamentWingBuilder().wing,
    ];
  }

  all(): ChallengeList {
    const result: Challenge[] = [];
    for (const wing of this._wings) {
      result.push(...wing.all);
    }
    return result as unknown as ChallengeList;
  }

  static readonly INSTANCE = new ChallengeCatalog();
}

class ChallengeRegistry {
  private readonly _catalog: ChallengeCatalog;

  constructor() {
    this._catalog = ChallengeCatalog.INSTANCE;
  }

  all(): ChallengeList {
    return this._catalog.all();
  }

  static readonly INSTANCE = new ChallengeRegistry();
}

export class Challenges {
  private readonly _members: ChallengeList;

  private constructor(members?: ChallengeList) {
    this._members = members ?? ChallengeRegistry.INSTANCE.all();
  }

  static createAll(): Challenges {
    return new Challenges();
  }

  static from(challenges: readonly Challenge[]): Challenges {
    return new Challenges(challenges as ChallengeList);
  }

  all(): ChallengeList {
    return this._members;
  }

  find(id: string | undefined): Challenge | undefined {
    return this._members.find((c) => c.id === id);
  }

  variantFor(c: Challenge, l: LanguageId): LessonVariant | undefined {
    return this._match(c.variants, l);
  }

  private _match(variants: readonly LessonVariant[], l: LanguageId): LessonVariant | undefined {
    const variant = variants.find((v) => v.language === l);
    return variant;
  }

  lesson(id: string | undefined, l: LanguageId): Lesson | undefined {
    const c = this.find(id);
    if (!c) {
      return undefined;
    }
    const v = this.variantFor(c, l);
    return v ? { challenge: c, variant: v } : undefined;
  }

  getLessonTrack(id: string): Track | undefined {
    return TracksRegistry.getLessonTrack(id);
  }
}
