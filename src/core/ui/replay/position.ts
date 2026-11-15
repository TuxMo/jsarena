export class PlaybackSpeed {
  static readonly NORMAL = new PlaybackSpeed(1);
  static readonly DOUBLE = new PlaybackSpeed(2);
  static readonly QUADRUPLE = new PlaybackSpeed(4);
  private static readonly STEP_MILLISECONDS = 700;
  private static readonly ANIMATED_SHARE = 0.8;

  private constructor(private readonly factor: number) {}

  static of(factor: number): PlaybackSpeed {
    return new PlaybackSpeed(factor);
  }

  multiplier(): number {
    return this.factor;
  }

  stepDelay(): number {
    return PlaybackSpeed.STEP_MILLISECONDS / this.factor;
  }

  animationMilliseconds(): number {
    return (PlaybackSpeed.STEP_MILLISECONDS * PlaybackSpeed.ANIMATED_SHARE) / this.factor;
  }
}

export class PlaybackSpeeds {
  static readonly ALL = new PlaybackSpeeds([
    PlaybackSpeed.NORMAL,
    PlaybackSpeed.DOUBLE,
    PlaybackSpeed.QUADRUPLE,
  ]);

  private constructor(private readonly speeds: readonly PlaybackSpeed[]) {}

  multipliers(): number[] {
    return this.speeds.map((speed) => speed.multiplier());
  }
}

export class Pace {
  constructor(
    readonly playing: boolean,
    readonly speed: PlaybackSpeed,
  ) {}

  playingAs(playing: boolean): Pace {
    return new Pace(playing, this.speed);
  }

  at(speed: PlaybackSpeed): Pace {
    return new Pace(this.playing, speed);
  }
}

export class Position {
  constructor(
    readonly index: number,
    readonly pace: Pace,
  ) {}

  static start(autoPlay: boolean, speed: PlaybackSpeed): Position {
    return new Position(0, new Pace(autoPlay, speed));
  }

  restarted(): Position {
    return new Position(0, this.pace);
  }

  previous(): Position {
    return new Position(Math.max(this.index - 1, 0), this.pace);
  }

  next(last: number): Position {
    return new Position(Math.min(this.index + 1, last), this.pace);
  }

  played(last: number): Position {
    return new Position(this.resumeIndex(last), this.pace.playingAs(true));
  }

  paused(): Position {
    return new Position(this.index, this.pace.playingAs(false));
  }

  ticked(last: number): Position {
    const advanced = this.index + 1;
    return new Position(Math.min(advanced, last), this.pace.playingAs(advanced < last));
  }

  withSpeed(speed: PlaybackSpeed): Position {
    return new Position(this.index, this.pace.at(speed));
  }

  private resumeIndex(last: number): number {
    return this.index === last ? Math.min(1, last) : this.index;
  }
}
