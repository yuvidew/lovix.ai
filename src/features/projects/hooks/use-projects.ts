/**
 * Hooks for projects list feature
 */

import { useTRPC } from "@/trpc/client";
import { useSuspenseQuery, useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useProjectsParams } from "./use-projects-params";

// Types for hook parameters
type ProjectType = 'WebApp' | 'Dashboard' | 'LandingPage' | 'Ecommerce' | 'CMS' | 'Mobile' | 'API' | 'Other';
type SortBy = 'updatedAt' | 'createdAt' | 'name';
type SortOrder = 'asc' | 'desc';

interface GetProjectsParams {
    search?: string;
    type?: ProjectType;
    sortBy?: SortBy;
    sortOrder?: SortOrder;
    page?: number;
    limit?: number;
}

// Get paginated projects with filters (suspense)
export const useSuspenseGetProjects = () => {
    const trpc = useTRPC();
    const [params] = useProjectsParams();
    const { pageSize, type, ...rest } = params;
    return useSuspenseQuery(
        trpc.projectsList.getMany.queryOptions({
            ...rest,
            type: type === "all" ? undefined : type,
            limit: pageSize,
        })
    );
};

// Get paginated projects with filters (non-suspense)
export const useGetProjects = (params: GetProjectsParams = {}) => {
    const trpc = useTRPC();
    return useQuery(
        trpc.projectsList.getMany.queryOptions(params)
    );
};

// Get project type counts for filter dropdown
export const useGetTypeCounts = () => {
    const trpc = useTRPC();
    return useQuery(
        trpc.projectsList.getTypeCounts.queryOptions()
    );
};

// Get total projects count
export const useGetTotalCount = () => {
    const trpc = useTRPC();
    return useQuery(
        trpc.projectsList.getTotalCount.queryOptions()
    );
};

// Create a new project
export const useCreateProject = () => {
    const trpc = useTRPC();
    const queryClient = useQueryClient();
    
    return useMutation(
        trpc.projectsList.create.mutationOptions({
            onSuccess: () => {
                // Invalidate projects list queries
                queryClient.invalidateQueries({
                    queryKey: trpc.projectsList.getMany.queryKey(),
                });
                queryClient.invalidateQueries({
                    queryKey: trpc.projectsList.getTypeCounts.queryKey(),
                });
                queryClient.invalidateQueries({
                    queryKey: trpc.projectsList.getTotalCount.queryKey(),
                });
            },
        })
    );
};

// Update a project
export const useUpdateProject = () => {
    const trpc = useTRPC();
    const queryClient = useQueryClient();
    
    return useMutation(
        trpc.projectsList.update.mutationOptions({
            onSuccess: () => {
                queryClient.invalidateQueries({
                    queryKey: trpc.projectsList.getMany.queryKey(),
                });
                queryClient.invalidateQueries({
                    queryKey: trpc.projectsList.getTypeCounts.queryKey(),
                });
            },
        })
    );
};

// Delete a project
export const useDeleteProject = () => {
    const trpc = useTRPC();
    const queryClient = useQueryClient();
    
    return useMutation(
        trpc.projectsList.delete.mutationOptions({
            onSuccess: () => {
                queryClient.invalidateQueries({
                    queryKey: trpc.projectsList.getMany.queryKey(),
                });
                queryClient.invalidateQueries({
                    queryKey: trpc.projectsList.getTypeCounts.queryKey(),
                });
                queryClient.invalidateQueries({
                    queryKey: trpc.projectsList.getTotalCount.queryKey(),
                });
            },
        })
    );
};

// Duplicate a project
export const useDuplicateProject = () => {
    const trpc = useTRPC();
    const queryClient = useQueryClient();
    
    return useMutation(
        trpc.projectsList.duplicate.mutationOptions({
            onSuccess: () => {
                queryClient.invalidateQueries({
                    queryKey: trpc.projectsList.getMany.queryKey(),
                });
                queryClient.invalidateQueries({
                    queryKey: trpc.projectsList.getTypeCounts.queryKey(),
                });
                queryClient.invalidateQueries({
                    queryKey: trpc.projectsList.getTotalCount.queryKey(),
                });
            },
        })
    );
};