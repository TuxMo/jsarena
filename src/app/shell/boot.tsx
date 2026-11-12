import { StrictMode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { BrowserRouter } from "react-router";
import { EN } from "../../core/ui/locale/en";
import { App } from "../app";
import type { Services } from "../services";

const ROOT_ID = "root";

export async function boot(page: Document, makeServices: () => Promise<Services>): Promise<Root> {
  const element = page.getElementById(ROOT_ID);
  if (element === null) {
    throw new Error(`JS Arena needs an element with the id ${ROOT_ID}`);
  }
  const root = createRoot(element);
  root.render(await makeServices().then(started, () => <StartFailed />));
  return root;
}

function started(services: Services) {
  return (
    <StrictMode>
      <BrowserRouter>
        <App services={services} />
      </BrowserRouter>
    </StrictMode>
  );
}

function StartFailed() {
  return (
    <p className="notice" role="alert">
      {EN.app.startFailed}
    </p>
  );
}
