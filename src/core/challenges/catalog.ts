import type { LanguageId } from "../contracts/strategy";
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
import { HalfHeartedHomunculus } from "./lessons/lab/half-hearted-homunculus";
import { LooseMummy } from "./lessons/lab/loose-mummy";
import { NanBanshee } from "./lessons/lab/nan-banshee";
import { StringySpider } from "./lessons/lab/stringy-spider";
import { AlphabeticGhoul } from "./lessons/library/alphabetic-ghoul";
import { AmnesiacApparition } from "./lessons/library/amnesiac-apparition";
import { ConfusedCollector } from "./lessons/library/confused-collector";
import { MutatingMimic } from "./lessons/library/mutating-mimic";
import { type Track, TracksRegistry } from "./track-types";
import type { Challenge, LessonVariant } from "./types";

export type Lesson = { readonly challenge: Challenge; readonly variant: LessonVariant };
export type ChallengeList = readonly [Challenge, ...Challenge[]];

class ChallengeRegistry {
  private readonly challenges: Challenge[];

  private constructor() {
    this.challenges = [
      new WanderingSkeleton().challenge(),
      new LexicalSpecter().challenge(),
      new GhostOfZero().challenge(),
      new AbyssStalker().challenge(),
      new SlipperySlime().challenge(),
      new StringySpider().challenge(),
      new NanBanshee().challenge(),
      new LooseMummy().challenge(),
      new HalfHeartedHomunculus().challenge(),
      new AlphabeticGhoul().challenge(),
      new ConfusedCollector().challenge(),
      new MutatingMimic().challenge(),
      new AmnesiacApparition().challenge(),
      new DeMorgansPoltergeist().challenge(),
      new EndlessPatrol().challenge(),
      new ResettingReplicant().challenge(),
      new LeakyLich().challenge(),
      new BlindHunter().challenge(),
      new DiagonalDrifter().challenge(),
      new RecklessBerserker().challenge(),
      new WallBumper().challenge(),
      new ThisBindingPhantom().challenge(),
      new PrototypeWraith().challenge(),
    ];
  }

  static readonly INSTANCE = new ChallengeRegistry();

  all(): ChallengeList {
    return this.challenges as unknown as ChallengeList;
  }
}

export class Challenges {
  private readonly members: ChallengeList;

  private constructor(members?: ChallengeList) {
    this.members = members ?? ChallengeRegistry.INSTANCE.all();
  }

  static readonly ALL = new Challenges();

  static of(challenges: readonly Challenge[]): Challenges {
    return new Challenges(challenges as ChallengeList);
  }

  all(): ChallengeList {
    return this.members;
  }

  find(id: string | undefined): Challenge | undefined {
    return this.members.find((challenge) => challenge.id === id);
  }

  variantFor(challenge: Challenge, language: LanguageId): LessonVariant | undefined {
    return challenge.variants.find((variant) => variant.language === language);
  }

  lesson(id: string | undefined, language: LanguageId): Lesson | undefined {
    const challenge = this.find(id);
    if (!challenge) {
      return undefined;
    }
    const variant = this.variantFor(challenge, language);
    if (!variant) {
      return undefined;
    }
    return { challenge, variant };
  }

  static getLessonTrack(lessonId: string): Track | undefined {
    return TracksRegistry.INSTANCE.getLessonTrack(lessonId);
  }
}
