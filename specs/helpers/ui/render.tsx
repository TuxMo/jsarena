import { act, type ReactElement } from "react";
import { createRoot, type Root } from "react-dom/client";

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined;
}

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

export type Rendered = {
  readonly container: HTMLElement;
  rerender(element: ReactElement): Promise<void>;
  unmount(): Promise<void>;
};

const mounted = new Set<Rendered>();

export async function render(element: ReactElement): Promise<Rendered> {
  const container = document.createElement("div");
  document.body.append(container);
  const root: Root = createRoot(container);
  await act(async () => root.render(element));
  const rendered: Rendered = {
    container,
    rerender: (next) => act(async () => root.render(next)),
    unmount: async () => {
      mounted.delete(rendered);
      await act(async () => root.unmount());
      container.remove();
    },
  };
  mounted.add(rendered);
  return rendered;
}

export async function unmountAll(): Promise<void> {
  await Promise.all([...mounted].map((rendered) => rendered.unmount()));
}
