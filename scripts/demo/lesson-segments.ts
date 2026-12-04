import type { DemoControls } from "./controls.ts";
import { CaptionTone } from "./overlay.ts";
import type { DemoPace } from "./pace.ts";
import type { DemoStage } from "./stage.ts";

export class FixSegment {
  private static readonly SOLUTION_TIMEOUT_MS = 20_000;
  private readonly stage: DemoStage;
  private readonly controls: DemoControls;

  constructor(stage: DemoStage, controls: DemoControls) {
    this.stage = stage;
    this.controls = controls;
  }

  run(pace: DemoPace): Promise<void> {
    return this.stage.segment("Reveal and fix", () => this.revealAndFix(pace));
  }

  private async revealAndFix(pace: DemoPace): Promise<void> {
    await this.stage.caption(
      "Reveal the solution, replace the code, run again.",
      CaptionTone.RUNNING,
    );
    await this.controls.clickButton("Reveal the solution");
    await pace.pause();
    await this.controls.clickButton("Replace my code");
    await this.complete(pace);
  }

  private async complete(pace: DemoPace): Promise<void> {
    await pace.pause();
    await this.controls.clickAria("Play");
    await this.stage.waitForText("Lesson complete", FixSegment.SOLUTION_TIMEOUT_MS);
    await this.celebrate(pace);
  }

  private async celebrate(pace: DemoPace): Promise<void> {
    await this.stage.caption(
      "Done. The fix was one line: list the cells you want, not the one you feared.",
      CaptionTone.DONE,
    );
    await pace.breathe();
  }
}

export class SafetySegment {
  private readonly stage: DemoStage;
  private readonly controls: DemoControls;

  constructor(stage: DemoStage, controls: DemoControls) {
    this.stage = stage;
    this.controls = controls;
  }

  run(pace: DemoPace): Promise<void> {
    return this.stage.segment("Endless Patrol", () => this.openLesson(pace));
  }

  private async openLesson(pace: DemoPace): Promise<void> {
    await this.stage.caption("Lesson two: a loop that never makes progress.");
    await this.controls.navMain("Learn");
    await this.stage.waitForHeading();
    await this.controls.clickLink("Start Algorithms");
    await this.openEndlessPatrol(pace);
  }

  private async openEndlessPatrol(pace: DemoPace): Promise<void> {
    await this.stage.waitForHeading();
    await this.controls.clickLink(/The Endless Patrol/, true);
    await this.stage.waitForHeading();
    await pace.pause();
    await this.runFrozen(pace);
  }

  private async runFrozen(pace: DemoPace): Promise<void> {
    await this.stage.caption(
      "Run it. The loop checks the same direction forever and never returns.",
      CaptionTone.RUNNING,
    );
    await this.controls.clickAria("Play");
    await this.controls.waitForAria("Play");
    await this.reportFrozen(pace);
  }

  private async reportFrozen(pace: DemoPace): Promise<void> {
    await this.stage.caption(
      "Only the monster froze. It runs in QuickJS inside a Web Worker — the page kept working.",
      CaptionTone.DONE,
    );
    await pace.breathe();
  }
}
