import { render } from "@specs/helpers/ui/render";
import { AccountProvider } from "@src/app/account/account-context";
import type { ReactElement } from "react";
import { accountFor, type Routes, type Setup } from "./support";

export async function renderAccount(element: ReactElement, routes: Routes, setup: Setup = {}) {
  const account = await accountFor(routes, setup);
  const rendered = await render(
    <AccountProvider session={account.session}>{element}</AccountProvider>,
  );
  return { ...account, rendered };
}
