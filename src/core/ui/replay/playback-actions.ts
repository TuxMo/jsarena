import type { Replay } from "../../replay/record";
import type { Playback } from "./playback";
import { PlaybackSpeed } from "./position";

export interface PlaybackAction {
  applyTo(playback: Playback): Playback;
}

export class Restart implements PlaybackAction {
  readonly type = "restart";

  applyTo(playback: Playback): Playback {
    const { position } = playback;
    return playback.moved(position.restarted());
  }
}

export class Previous implements PlaybackAction {
  readonly type = "previous";

  applyTo(playback: Playback): Playback {
    const { position } = playback;
    return playback.moved(position.previous());
  }
}

export class Next implements PlaybackAction {
  readonly type = "next";

  applyTo(playback: Playback): Playback {
    const { film, position } = playback;
    return playback.moved(position.next(film.last()));
  }
}

export class Play implements PlaybackAction {
  readonly type = "play";

  applyTo(playback: Playback): Playback {
    const { film, position } = playback;
    return playback.moved(position.played(film.last()));
  }
}

export class Pause implements PlaybackAction {
  readonly type = "pause";

  applyTo(playback: Playback): Playback {
    const { position } = playback;
    return playback.moved(position.paused());
  }
}

export class Tick implements PlaybackAction {
  readonly type = "tick";

  applyTo(playback: Playback): Playback {
    const { film, position } = playback;
    return playback.moved(position.ticked(film.last()));
  }
}

export class ChangeSpeed implements PlaybackAction {
  readonly type = "speed";

  constructor(readonly speed: number) {}

  applyTo(playback: Playback): Playback {
    const { position } = playback;
    return playback.moved(position.withSpeed(PlaybackSpeed.of(this.speed)));
  }
}

export class Load implements PlaybackAction {
  constructor(
    private readonly replay: Replay<unknown>,
    private readonly autoPlay: boolean,
  ) {}

  applyTo(playback: Playback): Playback {
    return playback.loaded(this.replay, this.autoPlay);
  }
}
