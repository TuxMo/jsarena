import type { DemoControls } from "./controls.ts";
import { CaptionTone } from "./overlay.ts";
import type { DemoPace } from "./pace.ts";
import type { DemoStage } from "./stage.ts";

export class LandingSegment {
  private readonly stage: DemoStage;
  private readonly controls: DemoControls;

  constructor(stage: DemoStage, controls: DemoControls) {
    this.stage = stage;
    this.controls = controls;
  }

  run(baseUrl: string, pace: DemoPace): Promise<void> {
    return this.stage.segment("Landing", () => this.perform(baseUrl, pace));
  }

  private async perform(baseUrl: string, pace: DemoPace): Promise<void> {
    await this.stage.open(baseUrl);
    await this.stage.caption("JS Arena — a browser game where your code runs the monster.");
    await pace.breathe();
    await this.stage.caption(
      "Two modes: fix broken strategies in Learn, then take them into Battle.",
      CaptionTone.RUNNING,
    );
    await this.enterLearn(pace);
  }

  private async enterLearn(pace: DemoPace): Promise<void> {
    await pace.pause();
    await this.controls.clickLink("Start learning");
    await this.stage.waitForHeading();
  }
}

export class StarterSegment {
  private readonly stage: DemoStage;
  private readonly controls: DemoControls;

  constructor(stage: DemoStage, controls: DemoControls) {
    this.stage = stage;
    this.controls = controls;
  }

  run(pace: DemoPace): Promise<void> {
    return this.stage.segment("Run broken starter", () => this.runStarter(pace));
  }

  private async runStarter(pace: DemoPace): Promise<void> {
    await this.stage.caption(
      "The Wandering Skeleton has one bug. Run it and watch where it breaks.",
    );
    await pace.pause();
    await this.stage.caption("Running…", CaptionTone.RUNNING);
    await this.controls.clickAria("Play");
    await this.finishStarter(pace);
  }

  private async finishStarter(pace: DemoPace): Promise<void> {
    await this.controls.waitForAria("Play");
    await this.stage.caption(
      "It walked straight onto a trap. The turn log shows exactly what happened.",
      CaptionTone.DONE,
    );
    await this.stepBack(pace);
  }

  private async stepBack(pace: DemoPace): Promise<void> {
    await pace.pause();
    await this.controls.clickAria("Previous turn");
    await pace.beat();
    await this.controls.clickAria("Previous turn");
    await pace.read();
  }
}

export class HintsSegment {
  private readonly stage: DemoStage;
  private readonly controls: DemoControls;

  constructor(stage: DemoStage, controls: DemoControls) {
    this.stage = stage;
    this.controls = controls;
  }

  run(pace: DemoPace): Promise<void> {
    return this.stage.segment("Hints", () => this.showHints(pace));
  }

  private async showHints(pace: DemoPace): Promise<void> {
    await this.stage.caption("Three escalating hints — each one gets more concrete.");
    await this.controls.clickButton("Hints");
    await pace.beat();
    await this.revealHints(pace);
  }

  private async revealHints(pace: DemoPace): Promise<void> {
    for (let index = 0; index < 3; index += 1) {
      await this.controls.clickButton("Show a hint");
      await pace.read();
    }
  }
}
