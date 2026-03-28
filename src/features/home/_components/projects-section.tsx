"use client";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ProjectCard } from "./project-card";
import { useRouter } from "next/navigation";
import { useTRPC } from "@/trpc/client";
import { useQuery } from "@tanstack/react-query";

export const ProjectsSection = () => {
    const router = useRouter();
    const trpc = useTRPC();
    
    const { data: projects, isLoading } = useQuery(
        trpc.home.getMany.queryOptions()
    );

    // Don't show section if no projects and not loading
    if (!isLoading && (!projects || projects.length === 0)) {
        return null;
    }

    return (
        <section className="border-t bg-muted/30 px-4 py-12">
            <div className="mx-auto max-w-7xl">
                <div className="mb-8 flex items-center justify-between">
                    <div>
                        <h2 className="text-2xl font-bold tracking-tight">Your Creations</h2>
                        <p className="mt-1 text-muted-foreground">
                            Recent websites and apps you&apos;ve built
                        </p>
                    </div>
                    <Button variant="outline" size="sm" onClick={() => router.push("/projects")}>
                        View All
                    </Button>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {isLoading ? (
                        // Loading skeletons
                        Array.from({ length: 4 }).map((_, i) => (
                            <div key={i} className="rounded-lg border p-4 space-y-3">
                                <Skeleton className="h-12 w-12 rounded-xl" />
                                <Skeleton className="h-4 w-3/4" />
                                <Skeleton className="h-3 w-full" />
                                <Skeleton className="h-3 w-2/3" />
                            </div>
                        ))
                    ) : (
                        projects?.map((project) => (
                            <ProjectCard
                                key={project.id}
                                id={project.id}
                                title={project.name}
                                description={project.description}
                                createdAt={project.createdAt}
                                href={`/projects/${project.id}`}
                            />
                        ))
                    )}
                </div>
            </div>
        </section>
    );
}
