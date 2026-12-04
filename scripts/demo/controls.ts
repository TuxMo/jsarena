import type { Page } from "@playwright/test";

export class DemoControls {
  private static readonly RUN_TIMEOUT_MS = 30_000;
  private readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async clickLink(name: string | RegExp, first = false): Promise<void> {
    const link = this.page.getByRole("link", { name });
    const target = first ? link.first() : link;
    await target.click();
  }

  async clickButton(name: string, first = false): Promise<void> {
    const button = this.page.getByRole("button", { name });
    const target = first ? button.first() : button;
    await target.click();
  }

  async navMain(name: string): Promise<void> {
    const navigation = this.page.getByRole("navigation", { name: "Main" });
    const link = navigation.getByRole("link", { name });
    await link.click();
  }

  async clickAria(label: string): Promise<void> {
    const button = this.page.locator(`button[aria-label="${label}"]`);
    await button.click();
  }

  async waitForAria(label: string, timeout = DemoControls.RUN_TIMEOUT_MS): Promise<void> {
    const button = this.page.locator(`button[aria-label="${label}"]`);
    await button.waitFor({ timeout });
  }

  async selectSpeed(label: string): Promise<void> {
    const summary = this.page.locator("summary[aria-label^='Speed:']");
    await summary.click();
    const option = this.page.getByRole("option", { name: label });
    await option.click();
  }
}
