import { ArenaRenderer, type PresentOptions, TurnDuration } from "../../renderer/arena-renderer";
import type { Stage } from "../../renderer/arena-scene";
import type { Presentation } from "../../renderer/presentation";

export class MotionOptions {
  constructor(
    private readonly reducedMotion: boolean,
    private readonly durationMilliseconds: number | undefined,
  ) {}

  options(): PresentOptions {
    const fallback = TurnDuration.DEFAULT.milliseconds();
    const durationMilliseconds = this.durationMilliseconds ?? fallback;
    return { animate: !this.reducedMotion, durationMilliseconds };
  }
}

export class DrawSession {
  readonly #renderer: Promise<ArenaRenderer>;
  #queue: Promise<unknown>;

  constructor(host: HTMLElement) {
    this.#renderer = ArenaRenderer.create(host);
    this.#queue = this.#renderer;
  }

  enqueue(work: (renderer: ArenaRenderer) => Promise<void>): void {
    this.#queue = this.#queue.then(() => this.run(work));
  }

  destroy(): void {
    void this.#renderer.then((created) => created.destroy());
  }

  private async run(work: (renderer: ArenaRenderer) => Promise<void>): Promise<void> {
    try {
      await work(await this.#renderer);
    } catch {
      return;
    }
  }
}

export class ArenaDrawing {
  #session: DrawSession | undefined;

  attach(host: HTMLElement): () => void {
    const session = new DrawSession(host);
    this.#session = session;
    return () => session.destroy();
  }

  load(stage: Stage): void {
    this.session().enqueue((renderer) => renderer.load(stage));
  }

  present(presentation: Presentation, options: PresentOptions): void {
    this.session().enqueue((renderer) => renderer.present(presentation, options));
  }

  private session(): DrawSession {
    return this.#session as DrawSession;
  }
}
