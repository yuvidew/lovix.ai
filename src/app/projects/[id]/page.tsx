import { ProjectsByIdView } from '@/features/projects-by-id/_components/projects-by-id-view'

interface ProjectByIdPageProps {
    params: Promise<{
        id: string
    }>
}

export default async function ProjectByIdPage({ params }: ProjectByIdPageProps) {
    const { id } = await params
    
    return (
        <ProjectsByIdView projectId={id} />
    )
}
