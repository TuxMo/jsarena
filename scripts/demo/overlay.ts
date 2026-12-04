import type { Page } from "@playwright/test";

export class CaptionTone {
  static readonly IDLE = new CaptionTone("#c8a84b");
  static readonly RUNNING = new CaptionTone("#d97c2a");
  static readonly DONE = new CaptionTone("#4a9e6e");
  private readonly color: string;

  private constructor(color: string) {
    this.color = color;
  }

  hex(): string {
    return this.color;
  }
}

export class DemoOverlay {
  private static readonly HIDE_SIGN_IN =
    'button:has-text("Sign in with Google") { visibility: hidden !important; }';
  private static readonly INSTALL_SCRIPT = `(function () {
  if (document.getElementById('_demo_overlay')) return;
  const card = document.createElement('div'); card.id = '_demo_overlay';
  Object.assign(card.style, { position: 'fixed', bottom: '52px', left: '50%', transform: 'translateX(-50%)', zIndex: '2147483647', width: '460px', background: 'rgba(253, 248, 237, 0.82)', backdropFilter: 'blur(8px)', border: '1px solid rgba(220, 201, 122, 0.7)', borderRadius: '12px', boxShadow: '0 8px 32px rgba(0,0,0,0.38), 0 2px 8px rgba(0,0,0,0.20)', padding: '14px 20px 13px', boxSizing: 'border-box', pointerEvents: 'none' });
  const header = document.createElement('div');
  Object.assign(header.style, { display: 'flex', alignItems: 'center', gap: '7px', marginBottom: '8px' });
  const dot = document.createElement('span'); dot.id = '_demo_dot';
  Object.assign(dot.style, { display: 'inline-block', width: '7px', height: '7px', borderRadius: '50%', background: '#c8a84b', flexShrink: '0', transition: 'background 0.35s' });
  const label = document.createElement('span'); label.textContent = 'narrator';
  Object.assign(label.style, { fontSize: '10px', fontFamily: 'system-ui, sans-serif', letterSpacing: '0.1em', textTransform: 'uppercase', color: '#a07840', lineHeight: '1' });
  header.append(dot, label);
  const text = document.createElement('p'); text.id = '_demo_text';
  Object.assign(text.style, { margin: '0', fontSize: '15px', lineHeight: '1.55', color: '#2e200a', fontFamily: 'Georgia, "Times New Roman", serif' });
  card.append(header, text); document.body.appendChild(card);
  globalThis.__demoCaption = function (msg, color) { text.textContent = msg; dot.style.background = color; };
})();`;
  private readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async install(): Promise<void> {
    await this.page.addScriptTag({ content: DemoOverlay.INSTALL_SCRIPT });
    await this.page.addStyleTag({ content: DemoOverlay.HIDE_SIGN_IN });
  }

  watch(): void {
    this.page.on("load", () => {
      void this.install().catch(() => undefined);
    });
  }

  async caption(line: string, tone: CaptionTone = CaptionTone.IDLE): Promise<void> {
    await this.page.evaluate(
      ([msg, color]: readonly [string, string]) =>
        (globalThis as { __demoCaption?: (t: string, h: string) => void }).__demoCaption?.(
          msg,
          color,
        ),
      [line, tone.hex()] as const,
    );
  }
}
