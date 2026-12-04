import type { Page } from "@playwright/test";
import { type CaptionTone, DemoOverlay } from "./overlay.ts";

export class DemoStage {
  private readonly page: Page;
  private readonly output: NodeJS.WriteStream;

  constructor(page: Page, output: NodeJS.WriteStream = process.stdout) {
    this.page = page;
    this.output = output;
  }

  watch(): void {
    new DemoOverlay(this.page).watch();
  }

  async segment(label: string, run: () => Promise<void>): Promise<void> {
    this.output.write(`\n▶  ${label}\n`);
    await run();
    this.output.write("   done\n");
  }

  async open(url: string): Promise<void> {
    await this.page.goto(url);
    await this.waitForHeading();
  }

  async waitForHeading(text?: string, timeout?: number): Promise<void> {
    const selector = text ? `h1:has-text('${text}')` : "h1";
    await this.page.waitForSelector(selector, timeout ? { timeout } : undefined);
    await new DemoOverlay(this.page).install();
  }

  async waitForText(text: string, timeout: number): Promise<void> {
    await this.page.waitForSelector(`text=${text}`, { timeout });
  }

  async waitForSubheading(text: string, timeout: number): Promise<void> {
    await this.page.waitForSelector(`h2:has-text('${text}')`, { timeout });
  }

  caption(line: string, tone?: CaptionTone): Promise<void> {
    return new DemoOverlay(this.page).caption(line, tone);
  }
}
