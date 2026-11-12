import { lazy } from "react";
import { Route, Routes } from "react-router";
import { LessonList } from "../features/learn/lesson-list";
import { ROUTE_PARAMETERS, ROUTES } from "./routes";
import { type Services, ServicesContext } from "./services";
import { MotionProvider } from "./settings";
import { Landing } from "./shell/landing";
import { NotFound } from "./shell/not-found";
import { Shell } from "./shell/shell";

const ANY_PATH = "*";

const LessonPage = lazy(() =>
  import("../features/learn/lesson-page").then((module) => ({ default: module.LessonPage })),
);
const BattlePage = lazy(() =>
  import("../features/battle/battle-page").then((module) => ({ default: module.BattlePage })),
);
const MonsterGallery = lazy(() =>
  import("../features/gallery/monster-gallery").then((module) => ({
    default: module.MonsterGallery,
  })),
);

export function App({ services }: { readonly services: Services }) {
  return (
    <ServicesContext.Provider value={services}>
      <MotionProvider>
        <Routes>
          <Route element={<Shell />}>
            <Route index element={<Landing />} />
            <Route path={ROUTES.learn} element={<LessonList />} />
            <Route
              path={`${ROUTES.learn}/:${ROUTE_PARAMETERS.lessonId}`}
              element={<LessonPage />}
            />
            <Route path={ROUTES.battle} element={<BattlePage />} />
            <Route path={ROUTES.monsters} element={<MonsterGallery />} />
            <Route path={ANY_PATH} element={<NotFound />} />
          </Route>
        </Routes>
      </MotionProvider>
    </ServicesContext.Provider>
  );
}
