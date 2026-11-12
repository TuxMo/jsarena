import { type RefObject, useCallback, useEffect, useRef } from "react";
import {
  ArenaRenderer,
  DEFAULT_TURN_MILLISECONDS,
  type PresentOptions,
} from "../../renderer/arena-renderer";
import type { Stage } from "../../renderer/arena-scene";
import type { Presentation } from "../../renderer/presentation";
import { EN } from "../locale/en";
import { uiText } from "../text";
import { ArenaDescription } from "./arena-description";

export type ArenaCanvasProps = {
  readonly stage: Stage;
  readonly presentation: Presentation;
  readonly reducedMotion: boolean;
  readonly durationMilliseconds?: number;
};

type Draw = (work: (renderer: ArenaRenderer) => Promise<void>) => void;

type Session = { readonly renderer: Promise<ArenaRenderer>; queue: Promise<unknown> };

export function ArenaCanvas(props: ArenaCanvasProps) {
  const host = useRef<HTMLDivElement>(null);
  useArenaDrawing(host, props);
  return (
    <figure
      className="arena"
      aria-label={uiText(EN.board.figure, { round: props.presentation.round })}
    >
      <div className="arena-canvas" ref={host} aria-hidden="true" />
      <ArenaDescription board={props.stage.board} presentation={props.presentation} />
    </figure>
  );
}

function useArenaDrawing(host: RefObject<HTMLDivElement | null>, props: ArenaCanvasProps): void {
  const { stage, presentation } = props;
  const motion = useMotionOptions(props);
  const draw = useArenaRenderer(host);
  useEffect(() => draw((renderer) => renderer.load(stage)), [draw, stage]);
  useEffect(
    () => draw((renderer) => renderer.present(presentation, motion.current)),
    [draw, presentation, motion],
  );
}
function useMotionOptions(props: ArenaCanvasProps): RefObject<PresentOptions> {
  const durationMilliseconds = props.durationMilliseconds ?? DEFAULT_TURN_MILLISECONDS;
  const motion = useRef<PresentOptions>({ animate: false, durationMilliseconds });
  motion.current = { animate: !props.reducedMotion, durationMilliseconds };
  return motion;
}

function useArenaRenderer(host: RefObject<HTMLDivElement | null>): Draw {
  const session = useRef<Session | undefined>(undefined);
  useEffect(() => {
    const renderer = ArenaRenderer.create(host.current as HTMLDivElement);
    session.current = { renderer, queue: renderer };
    return () => void renderer.then((created) => created.destroy());
  }, [host]);
  return useCallback<Draw>((work) => enqueue(session.current as Session, work), []);
}

function enqueue(session: Session, work: (renderer: ArenaRenderer) => Promise<void>): void {
  session.queue = session.queue
    .then(() => session.renderer)
    .then(work)
    .catch(() => undefined);
}
