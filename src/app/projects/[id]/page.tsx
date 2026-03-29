import { ProjectByIdError, ProjectByIdLoading } from '@/features/projects-by-id/_components';
import { ProjectsByIdView } from '@/features/projects-by-id/_components/projects-by-id-view'
import { prefetchProjectById } from '@/features/projects-by-id/server/prefetch';
import { requireAuth } from '@/lib/auth-utils';
import { HydrateClient } from '@/trpc/server';
import { Suspense } from 'react';
import { ErrorBoundary } from 'react-error-boundary';

interface ProjectByIdPageProps {
    params: Promise<{
        id: string
    }>
}

export default async function ProjectByIdPage({ params }: ProjectByIdPageProps) {
    const { id } = await params
    await requireAuth();

    prefetchProjectById({ projectId: id });
    
    return (
        <HydrateClient>
            <ErrorBoundary fallback={<ProjectByIdError error={new Error("An error occurred")} reset={() => {}} />}>
                <Suspense fallback={<ProjectByIdLoading />}>
                    <ProjectsByIdView projectId={id} />
                </Suspense>
            </ErrorBoundary>
        </HydrateClient>
    )
}
