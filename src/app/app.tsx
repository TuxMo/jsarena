import { Route, Routes } from "react-router";
import { AccountProvider } from "./account/account-context";
import { MotionProvider } from "./motion/motion-provider";
import { PageRoutes } from "./routes/page-routes";
import type { Services } from "./services/services";
import { ServicesScope } from "./services/services-scope";
import { Landing } from "./shell/landing";
import { Shell } from "./shell/shell";

export function App({ services }: { readonly services: Services }) {
  const scope = ServicesScope.HERE;
  return (
    <scope.context.Provider value={scope.held(services)}>
      <MotionProvider>
        <AccountProvider session={services.account}>
          <Routes>
            <Route element={<Shell />}>
              <Route index element={<Landing />} />
              {PageRoutes.ALL.elements()}
            </Route>
          </Routes>
        </AccountProvider>
      </MotionProvider>
    </scope.context.Provider>
  );
}
