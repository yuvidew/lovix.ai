import { prefetch, trpc } from "@/trpc/server";

/** Prefetch projects data */
export const prefetchProjectById = (params: { projectId: string }) => {
    return prefetch(trpc.projects.getById.queryOptions(params));
}