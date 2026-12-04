import type { DemoControls } from "./controls.ts";
import { CaptionTone } from "./overlay.ts";
import type { DemoPace } from "./pace.ts";
import type { DemoStage } from "./stage.ts";

export class BattleCarrySegment {
  private static readonly LOAD_TIMEOUT_MS = 15_000;
  private static readonly CARRY_TIMEOUT_MS = 10_000;
  private readonly stage: DemoStage;
  private readonly controls: DemoControls;

  constructor(stage: DemoStage, controls: DemoControls) {
    this.stage = stage;
    this.controls = controls;
  }

  run(pace: DemoPace): Promise<void> {
    return this.stage.segment("Try in Battle", () => this.navigate(pace));
  }

  private async navigate(pace: DemoPace): Promise<void> {
    await this.stage.caption(
      "Take the fixed strategy into the arena. Same monster, same seed, same look.",
    );
    await this.controls.navMain("Learn");
    await this.stage.waitForHeading();
    await this.controls.clickLink("Continue JavaScript");
    await this.openSkeleton(pace);
  }

  private async openSkeleton(pace: DemoPace): Promise<void> {
    await this.stage.waitForHeading("JavaScript", BattleCarrySegment.LOAD_TIMEOUT_MS);
    await this.controls.clickLink(/The Wandering Skeleton/, true);
    await this.stage.waitForHeading("The Wandering Skeleton", BattleCarrySegment.LOAD_TIMEOUT_MS);
    await pace.pause();
    await this.openBattle(pace);
  }

  private async openBattle(pace: DemoPace): Promise<void> {
    await this.controls.clickButton("Try in Battle", true);
    await this.stage.waitForHeading("Monster Pit", BattleCarrySegment.LOAD_TIMEOUT_MS);
    await this.stage.waitForText("came along", BattleCarrySegment.CARRY_TIMEOUT_MS);
    await this.confirmCarry(pace);
  }

  private async confirmCarry(pace: DemoPace): Promise<void> {
    await this.stage.caption(
      "Strategy and monster carried over. Pick an opponent and run.",
      CaptionTone.DONE,
    );
    await pace.breathe();
  }
}

export class MatchSegment {
  private static readonly MATCH_TIMEOUT_MS = 30_000;
  private readonly stage: DemoStage;
  private readonly controls: DemoControls;

  constructor(stage: DemoStage, controls: DemoControls) {
    this.stage = stage;
    this.controls = controls;
  }

  run(pace: DemoPace): Promise<void> {
    return this.stage.segment("Run match", () => this.perform(pace));
  }

  private async perform(pace: DemoPace): Promise<void> {
    await this.stage.caption("Running a match against the built-in opponent…", CaptionTone.RUNNING);
    await this.controls.clickButton("Run match");
    await this.stage.waitForSubheading("Result", MatchSegment.MATCH_TIMEOUT_MS);
    await this.stage.caption(
      "Every match is replayable — step through it turn by turn.",
      CaptionTone.DONE,
    );
    await pace.read();
  }
}

export class ReplaySegment {
  private static readonly PAUSE_TIMEOUT_MS = 5_000;
  private readonly stage: DemoStage;
  private readonly controls: DemoControls;

  constructor(stage: DemoStage, controls: DemoControls) {
    this.stage = stage;
    this.controls = controls;
  }

  run(pace: DemoPace): Promise<void> {
    return this.stage.segment("Replay", () => this.stepAndPlay(pace));
  }

  private async stepAndPlay(pace: DemoPace): Promise<void> {
    await this.stage.caption(
      "Restart and step. Every decision, every attack, every rejection is here.",
    );
    await this.controls.clickAria("Restart");
    await pace.beat();
    await this.stepTurns(pace);
    await this.playFast(pace);
  }

  private async stepTurns(pace: DemoPace): Promise<void> {
    for (let turn = 0; turn < 4; turn += 1) {
      await this.controls.clickAria("Next turn");
      await pace.beat();
    }
  }

  private async playFast(pace: DemoPace): Promise<void> {
    await pace.pause();
    await this.stage.caption("Speed up and play through to the end.", CaptionTone.RUNNING);
    await this.controls.selectSpeed("4×");
    await this.controls.clickAria("Play");
    await new OutroSegment(this.stage, this.controls).run(pace, ReplaySegment.PAUSE_TIMEOUT_MS);
  }
}

export class OutroSegment {
  private readonly stage: DemoStage;
  private readonly controls: DemoControls;

  constructor(stage: DemoStage, controls: DemoControls) {
    this.stage = stage;
    this.controls = controls;
  }

  async run(pace: DemoPace, pauseTimeout: number): Promise<void> {
    await this.controls.waitForAria("Pause", pauseTimeout);
    await pace.read();
    await this.controls.clickAria("Pause");
    await this.stage.caption(
      "44 lessons across three tracks. No account needed to learn or fight.",
      CaptionTone.DONE,
    );
    await pace.breathe();
  }
}
