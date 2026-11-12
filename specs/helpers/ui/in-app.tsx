import type { Services } from "@src/app/services";
import { ServicesContext } from "@src/app/services";
import { MotionProvider } from "@src/app/settings";
import type { ReactElement } from "react";
import { MemoryRouter, Route, Routes } from "react-router";
import { specServices } from "../platform/services";
import { type Rendered, render } from "./render";

export type InAppOptions = {
  readonly services?: Services;
  readonly path?: string;
  readonly route?: string;
  readonly state?: unknown;
};

export async function renderInApp(
  element: ReactElement,
  options: InAppOptions = {},
): Promise<Rendered> {
  const services = options.services ?? (await specServices());
  const entry = entryOf(options);
  const wrap = (child: ReactElement) => (
    <MemoryRouter initialEntries={[entry]}>
      <ServicesContext.Provider value={services}>
        <MotionProvider>
          <Routes>
            <Route path={options.route ?? "*"} element={child} />
          </Routes>
        </MotionProvider>
      </ServicesContext.Provider>
    </MemoryRouter>
  );
  const rendered = await render(wrap(element));
  return { ...rendered, rerender: (next) => rendered.rerender(wrap(next)) };
}

function entryOf({ path = "/", state }: InAppOptions) {
  const url = new URL(path, "http://spec.local");
  return { pathname: url.pathname, search: url.search, state };
}
