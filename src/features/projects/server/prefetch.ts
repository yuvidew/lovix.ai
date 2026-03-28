import { prefetch, trpc } from "@/trpc/server";
import type { inferInput } from "@trpc/tanstack-react-query";


/** Prefetch projects data */
export const prefetchProjects = (params: inferInput<typeof trpc.projectsList.getMany>) => {
    return prefetch(trpc.projectsList.getMany.queryOptions(params));
}

/** Prefetch project type counts */
export const prefetchProjectTypeCounts = () => {
    return prefetch(trpc.projectsList.getTypeCounts.queryOptions());
}

/** Prefetch project total count */
export const prefetchProjectTotalCount = () => {
    return prefetch(trpc.projectsList.getTotalCount.queryOptions());
}