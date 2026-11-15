import { type RefObject, useEffect, useRef, useState } from "react";
import type { PresentOptions } from "../../renderer/arena-renderer";
import type { Stage } from "../../renderer/arena-scene";
import type { Presentation } from "../../renderer/presentation";
import EN from "../locale/en.json";
import { Template } from "../text/template";
import { ArenaDescription } from "./arena-description";
import { ArenaDrawing, MotionOptions } from "./drawing";

export type ArenaCanvasProps = {
  readonly stage: Stage;
  readonly presentation: Presentation;
  readonly reducedMotion: boolean;
  readonly durationMilliseconds?: number;
};

export function ArenaCanvas(props: ArenaCanvasProps) {
  const host = useRef<HTMLDivElement>(null);
  const { stage, presentation } = props;
  useArenaDrawing(host, props);
  return (
    <figure
      className="arena"
      aria-label={new Template(EN.board.figure).fill({ round: presentation.round })}
    >
      <div className="arena-canvas" ref={host} aria-hidden="true" />
      <ArenaDescription board={stage.board} presentation={presentation} />
    </figure>
  );
}

export function useArenaDrawing(
  host: RefObject<HTMLDivElement | null>,
  props: ArenaCanvasProps,
): void {
  const drawing = useAttachedDrawing(host);
  useDrawnStage(drawing, props.stage);
  useDrawnPresentation(drawing, props);
}

export function useAttachedDrawing(host: RefObject<HTMLDivElement | null>): ArenaDrawing {
  const [drawing] = useState(() => new ArenaDrawing());
  useEffect(() => drawing.attach(host.current as HTMLDivElement), [drawing, host]);
  return drawing;
}

export function useDrawnStage(drawing: ArenaDrawing, stage: Stage): void {
  useEffect(() => drawing.load(stage), [drawing, stage]);
}

export function useDrawnPresentation(drawing: ArenaDrawing, props: ArenaCanvasProps): void {
  const motion = useMotionOptions(props);
  const { presentation } = props;
  useEffect(() => drawing.present(presentation, motion.current), [drawing, presentation, motion]);
}

export function useMotionOptions({
  reducedMotion,
  durationMilliseconds,
}: ArenaCanvasProps): RefObject<PresentOptions> {
  const options = new MotionOptions(reducedMotion, durationMilliseconds).options();
  const motion = useRef(options);
  motion.current = options;
  return motion;
}
