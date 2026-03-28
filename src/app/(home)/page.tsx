

import { HomeError, HomeLoading, HomeView } from "@/features/home/_components/home-view";
import { homeParamsLoader } from "@/features/home/server/params.loader";
import { prefetchHomeProjects } from "@/features/home/server/prefetch";
import { requireAuth } from "@/lib/auth-utils";
import { HydrateClient } from "@/trpc/server";
import { Suspense } from "react";
import { ErrorBoundary } from 'react-error-boundary';


export default async function Home() {
  await requireAuth();

  await homeParamsLoader({})
  prefetchHomeProjects();
  return (
    <HydrateClient>
      <ErrorBoundary fallback={<HomeError />}>
        <Suspense fallback={<HomeLoading />}>
          <HomeView />
        </Suspense>
      </ErrorBoundary>
    </HydrateClient>
  );
}
