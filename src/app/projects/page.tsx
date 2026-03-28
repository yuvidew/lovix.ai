import { Suspense } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { HydrateClient } from '@/trpc/server';
import { ProjectsContent } from '@/features/projects/_components/projects-content';
import { ProjectsLoading } from '@/features/projects/_components/projects-loading';
import { ProjectsError } from '@/features/projects/_components/projects-error';
import { SearchParams } from 'nuqs';
import { requireAuth } from '@/lib/auth-utils';
import { projectsParamsLoader } from '@/features/projects/server/params-loader';
import { prefetchProjects, prefetchProjectTotalCount, prefetchProjectTypeCounts } from '@/features/projects/server/prefetch';

// Force dynamic rendering since this page requires authentication
export const dynamic = 'force-dynamic';

interface Props {
    searchParams: Promise<SearchParams>
}

const ProjectPage = async ({
    searchParams
}: Props) => {
    await requireAuth();

    const resolvedSearchParams = await searchParams;
    const projectParams = await projectsParamsLoader(resolvedSearchParams);

    const { pageSize, type, ...restParams } = projectParams;
    prefetchProjects({
        ...restParams,
        type: type === "all" ? undefined : type,
        limit: pageSize,
    });
    prefetchProjectTypeCounts();
    prefetchProjectTotalCount();

    return (
        <HydrateClient>
            <ErrorBoundary FallbackComponent={ProjectsError}>
                <Suspense fallback={<ProjectsLoading />}>
                    <ProjectsContent />
                </Suspense>
            </ErrorBoundary>
        </HydrateClient>
    );
}

export default ProjectPage;
