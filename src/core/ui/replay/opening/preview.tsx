import { ArenaOpening } from "../../../replay/opening";
import type { OpeningRecord } from "../../../replay/opening-record";
import { ArenaCanvas } from "../arena-canvas";

export type OpeningPreviewProps = {
  readonly opening: OpeningRecord;
  readonly labels: ReadonlyMap<string, string>;
  readonly reducedMotion: boolean;
};

export function OpeningPreview({ opening, labels, reducedMotion }: OpeningPreviewProps) {
  const arena = new ArenaOpening(opening);
  return (
    <ArenaCanvas
      stage={arena.stage()}
      presentation={arena.present(labels)}
      reducedMotion={reducedMotion}
    />
  );
}
