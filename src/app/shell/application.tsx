import { StrictMode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { BrowserRouter } from "react-router";
import EN from "../../core/ui/locale/frame.en.json";
import { App } from "../app";
import type { Services } from "../services/services";

export function StartFailed() {
  return (
    <p className="notice" role="alert">
      {EN.app.startFailed}
    </p>
  );
}

export function AppRoot({ services }: { readonly services: Services }) {
  return (
    <StrictMode>
      <BrowserRouter>
        <App services={services} />
      </BrowserRouter>
    </StrictMode>
  );
}

export class Application {
  private static readonly ROOT_ID = "root";
  constructor(
    private readonly page: Document,
    private readonly makeServices: () => Promise<Services>,
  ) {}
  async start(): Promise<Root> {
    const root = createRoot(this.element());
    const started = await this.makeServices().then(
      (services) => <AppRoot services={services} />,
      () => <StartFailed />,
    );
    root.render(started);
    return root;
  }
  private element(): HTMLElement {
    const element = this.page.getElementById(Application.ROOT_ID);
    if (element === null) {
      throw new Error(`JS Arena needs an element with the id ${Application.ROOT_ID}`);
    }
    return element;
  }
}
