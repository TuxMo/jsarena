import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Page } from "@playwright/test";

export class ParityEvidence {
  constructor(
    private readonly page: Page,
    private readonly folder: string,
  ) {}

  async capture(fixture: string): Promise<void> {
    await this.page.evaluate(() => document.fonts.ready);
    mkdirSync(this.folder, { recursive: true });
    await this.page.screenshot({ path: join(this.folder, "actual.png"), animations: "disabled" });
    const geometry = await this.geometry();
    const report = {
      status: geometry.matches ? "match" : "mismatch",
      fixture,
      reference: null,
      geometry,
    };
    const text = JSON.stringify(report, undefined, 2);
    writeFileSync(join(this.folder, "report.json"), `${text}\n`);
  }

  private geometry(): Promise<ShellGeometry> {
    return this.page.evaluate(() => ({
      viewport: { width: window.innerWidth, height: window.innerHeight },
      documentWidth: document.documentElement.scrollWidth,
      header: document.querySelector("header")?.getBoundingClientRect().toJSON(),
      matches:
        document.querySelector("header")?.getBoundingClientRect().height === 68 &&
        document.documentElement.scrollWidth === window.innerWidth,
    }));
  }
}

interface ShellGeometry {
  readonly viewport: { readonly width: number; readonly height: number };
  readonly documentWidth: number;
  readonly header: DOMRect | undefined;
  readonly matches: boolean;
}
