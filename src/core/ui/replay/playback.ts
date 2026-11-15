import type { TurnRecord } from "../../contracts/turn";
import type { Stage } from "../../renderer/arena-scene";
import { FramePresentation, type Presentation } from "../../renderer/presentation";
import { ReplayFrames } from "../../replay/frames";
import type { Replay, ReplayFrame } from "../../replay/record";
import { CombatantLanguages } from "../text/languages";
import { PlaybackSpeed, Position } from "./position";

export type ReplayEnding = { readonly winnerId: string | undefined };

export class Film {
  private constructor(
    private readonly source: Replay<unknown>,
    private readonly frames: readonly ReplayFrame[],
  ) {}

  static of(replay: Replay<unknown>): Film {
    return new Film(replay, ReplayFrames.of(replay).all());
  }

  replay(): Replay<unknown> {
    return this.source;
  }

  shows(replay: Replay<unknown>): boolean {
    return this.source === replay;
  }

  last(): number {
    return this.frames.length - 1;
  }

  frameAt(index: number): ReplayFrame {
    return this.frames[index] as ReplayFrame;
  }

  turnsBefore(index: number): TurnRecord[] {
    const { turns } = this.source;
    return turns.slice(0, index);
  }

  languages(): CombatantLanguages {
    return new CombatantLanguages(this.source.combatants);
  }

  stage(): Stage {
    const { initial, combatants } = this.source;
    return { board: initial.board, combatants };
  }

  present(
    frame: ReplayFrame,
    labels: ReadonlyMap<string, string>,
    outcome: ReplayEnding | undefined,
  ): Presentation {
    const { combatants } = this.source;
    const ending = outcome === undefined ? {} : { outcome };
    return FramePresentation.of({ frame, combatants, labels, ...ending }).present();
  }
}

export class Playback {
  private constructor(
    readonly film: Film,
    readonly position: Position,
  ) {}

  static start(replay: Replay<unknown>, autoPlay: boolean): Playback {
    return new Playback(Film.of(replay), Position.start(autoPlay, PlaybackSpeed.NORMAL));
  }

  loaded(replay: Replay<unknown>, autoPlay: boolean): Playback {
    return new Playback(Film.of(replay), Position.start(autoPlay, this.speed()));
  }

  moved(position: Position): Playback {
    return new Playback(this.film, position);
  }

  frame(): ReplayFrame {
    return this.film.frameAt(this.position.index);
  }

  atEnd(): boolean {
    return this.position.index === this.film.last();
  }

  canStepBack(): boolean {
    return this.position.index > 0;
  }

  canStepForward(): boolean {
    return this.position.index < this.film.last();
  }

  isPlaying(): boolean {
    const { pace } = this.position;
    return pace.playing;
  }

  speed(): PlaybackSpeed {
    const { pace } = this.position;
    return pace.speed;
  }

  endingWhenFinished<Ending>(ending: Ending): Ending | undefined {
    return this.atEnd() ? ending : undefined;
  }
}
