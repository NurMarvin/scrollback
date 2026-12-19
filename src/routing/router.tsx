import {
  createRootRoute,
  createRoute,
  createRouter,
  Navigate,
  useParams,
} from "@tanstack/react-router";

import { ForumPage } from "@/features/forum/ForumPage";
import { GamePage } from "@/features/game/GamePage";
import { RulesPage } from "@/features/rules/RulesPage";
import { Shell } from "@/shell/Shell";

import { dailyTarget, isDailyDay, unlimitedTarget } from "./runTargets";

const rootRoute = createRootRoute({ component: Shell });

function DailyPost() {
  const { day } = useParams({ from: "/daily/$day" });
  if (!isDailyDay(day)) return <Navigate to="/" replace />;
  return <GamePage key={day} target={dailyTarget(day)} />;
}

function UnlimitedPost() {
  const { runId } = useParams({ from: "/unlimited/$runId" });
  return <GamePage key={runId} target={unlimitedTarget(runId, null)} />;
}

function PackForum() {
  const { packId } = useParams({ from: "/packs/$packId" });
  return <ForumPage key={packId} mode="unlimited" packId={packId} />;
}

function PackPost() {
  const { packId, runId } = useParams({ from: "/packs/$packId/$runId" });
  return <GamePage key={runId} target={unlimitedTarget(runId, packId)} />;
}

const routeTree = rootRoute.addChildren([
  createRoute({
    getParentRoute: () => rootRoute,
    path: "/",
    component: () => <ForumPage key="daily" mode="daily" packId={null} />,
  }),
  createRoute({ getParentRoute: () => rootRoute, path: "/daily/$day", component: DailyPost }),
  createRoute({
    getParentRoute: () => rootRoute,
    path: "/unlimited",
    component: () => <ForumPage key="unlimited" mode="unlimited" packId={null} />,
  }),
  createRoute({
    getParentRoute: () => rootRoute,
    path: "/unlimited/$runId",
    component: UnlimitedPost,
  }),
  createRoute({ getParentRoute: () => rootRoute, path: "/packs/$packId", component: PackForum }),
  createRoute({
    getParentRoute: () => rootRoute,
    path: "/packs/$packId/$runId",
    component: PackPost,
  }),
  createRoute({ getParentRoute: () => rootRoute, path: "/how-to-play", component: RulesPage }),
]);

export const router = createRouter({ routeTree, defaultPreload: "intent" });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
