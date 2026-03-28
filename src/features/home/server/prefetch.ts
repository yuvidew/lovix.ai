import {prefetch, trpc } from "@/trpc/server";

/** Prefetches the home projects data */
export const prefetchHomeProjects = () =>{
    return prefetch(trpc.home.getMany.queryOptions());
}