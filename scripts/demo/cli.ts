import { type Browser, chromium, type Page } from "@playwright/test";
import { BattleCarrySegment, MatchSegment, ReplaySegment } from "./battle-segments.ts";
import { DemoControls } from "./controls.ts";
import { HintsSegment, LandingSegment, StarterSegment } from "./intro-segments.ts";
import { FixSegment, SafetySegment } from "./lesson-segments.ts";
import { DemoPace } from "./pace.ts";
import { DemoStage } from "./stage.ts";

export interface DemoBrowserLauncher {
  launch(): Promise<Browser>;
}

export class ChromeDemoLauncher implements DemoBrowserLauncher {
  private static readonly WINDOW_SIZE = "--window-size=1280,860";
  private static readonly WINDOW_POS = "--window-position=0,25";

  launch(): Promise<Browser> {
    return chromium.launch({
      channel: "chrome",
      headless: false,
      args: [ChromeDemoLauncher.WINDOW_SIZE, ChromeDemoLauncher.WINDOW_POS],
    });
  }
}

export class DemoTour {
  private readonly stage: DemoStage;
  private readonly controls: DemoControls;

  constructor(stage: DemoStage, controls: DemoControls) {
    this.stage = stage;
    this.controls = controls;
  }

  async play(baseUrl: string, pace: DemoPace): Promise<void> {
    this.stage.watch();
    await new LandingSegment(this.stage, this.controls).run(baseUrl, pace);
    await new StarterSegment(this.stage, this.controls).run(pace);
    await new HintsSegment(this.stage, this.controls).run(pace);
    await this.playArena(pace);
  }

  private async playArena(pace: DemoPace): Promise<void> {
    await new FixSegment(this.stage, this.controls).run(pace);
    await new SafetySegment(this.stage, this.controls).run(pace);
    await new BattleCarrySegment(this.stage, this.controls).run(pace);
    await new MatchSegment(this.stage, this.controls).run(pace);
    await new ReplaySegment(this.stage, this.controls).run(pace);
  }
}

export class DemoCli {
  private static readonly DEFAULT_URL = "http://localhost:4173";
  private static readonly VIEWPORT_WIDTH = 1280;
  private static readonly VIEWPORT_HEIGHT = 800;
  private readonly baseUrl: string;
  private readonly launcher: DemoBrowserLauncher;

  constructor(
    baseUrl: string = DemoCli.DEFAULT_URL,
    launcher: DemoBrowserLauncher = new ChromeDemoLauncher(),
  ) {
    this.baseUrl = baseUrl;
    this.launcher = launcher;
  }

  async run(
    pace: DemoPace = DemoPace.realtime(),
    output: NodeJS.WriteStream = process.stdout,
    errorOutput: NodeJS.WriteStream = process.stderr,
  ): Promise<number> {
    try {
      await this.execute(pace, output);
      return 0;
    } catch (error) {
      errorOutput.write(`${String(error)}\n`);
      return 1;
    }
  }

  private async execute(pace: DemoPace, output: NodeJS.WriteStream): Promise<void> {
    const browser = await this.launcher.launch();
    const context = await browser.newContext({
      viewport: { width: DemoCli.VIEWPORT_WIDTH, height: DemoCli.VIEWPORT_HEIGHT },
    });
    const page = await context.newPage();
    await new DemoTour(new DemoStage(page, output), new DemoControls(page)).play(
      this.baseUrl,
      pace,
    );
    await this.waitUntilClosed(page, output);
  }

  private waitUntilClosed(page: Page, output: NodeJS.WriteStream): Promise<void> {
    output.write("\n✅  Recording run complete. Close the browser window when ready.\n");
    return new Promise((resolve) => {
      page.once("close", () => resolve());
    });
  }
}
