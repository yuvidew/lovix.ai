"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { ProjectCard } from "./project-card";
import { useRouter } from "next/navigation";
import { useTRPC } from "@/trpc/client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Spinner } from "@/components/ui/spinner";
import { Trash2Icon } from "lucide-react";

export const ProjectsSection = () => {
    const router = useRouter();
    const trpc = useTRPC();
    const queryClient = useQueryClient();
    const [deleteId, setDeleteId] = useState<string | null>(null);
    
    const { data: projects, isLoading } = useQuery(
        trpc.home.getMany.queryOptions()
    );

    const { mutate: deleteProject, isPending } = useMutation({
        ...trpc.home.delete.mutationOptions(),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: trpc.home.getMany.queryKey() });
            toast.success("Project deleted successfully");
            setDeleteId(null);
        },
        onError: (error) => {
            toast.error(error.message || "Failed to delete project");
        },
    });

    const handleDelete = (id: string) => {
        setDeleteId(id);
    };

    const confirmDelete = () => {
        if (deleteId) {
            deleteProject({ projectId: deleteId }, {
                onSuccess: () => {
                    queryClient.invalidateQueries({ queryKey: trpc.home.getMany.queryKey() });
                    toast.success("Project deleted successfully");
                    setDeleteId(null);
                }
            });
        }
    };

    // Don't show section if no projects and not loading
    if (!isLoading && (!projects || projects.length === 0)) {
        return null;
    }

    return (
        <>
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
                                    onDelete={handleDelete}
                                />
                            ))
                        )}
                    </div>
                </div>
            </section>

            <AlertDialog open={!!deleteId} >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete the project
                            and all its associated conversations and code.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={confirmDelete}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            disabled={isPending}
                        >
                            {isPending ? (
                            <>
                                <Spinner/>
                                Deleting...
                            </>
                        ) : (
                            <>
                                <Trash2Icon/>
                                Continue
                            </>
                        )}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    );
}
