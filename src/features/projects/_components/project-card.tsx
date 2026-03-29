"use client";

import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
    Clock,
    ExternalLink,
    type LucideIcon,
    Trash2Icon,
} from "lucide-react";
import { useAlertDialog } from "../hooks/use-alert-dialog";

export interface Project {
    id: string | number;
    title: string;
    description: string;
    type: string;
    icon: LucideIcon;
    createdAt: string;
    href: string;
}

interface ProjectCardProps {
    project: Project;
    onOpen?: (project: Project) => void;
}

export const ProjectCard = ({
    project,
    onOpen,
}: ProjectCardProps) => {
    const {onOpenChange} = useAlertDialog();


    return (
        <Card
            className="group cursor-pointer transition-all hover:shadow-md hover:ring-2 hover:ring-primary/20 py-0"
            onClick={() => onOpen?.(project)}
        >
            <CardHeader className="p-4">
                <div className="flex items-start justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                        <project.icon className="h-6 w-6 text-primary" />
                    </div>
                    <div className="flex gap-1">
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={(e) => {
                                e.stopPropagation();
                                window.open(project.href, "_blank");
                            }}
                        >
                            <ExternalLink className="h-3 w-3" />
                        </Button>
                        <Button 
                            variant="destructive"
                            size="icon"
                            onClick={(e) => {
                                e.stopPropagation();
                                onOpenChange(true, {
                                    projectId: String(project.id),
                                    projectTitle: project.title,
                                });
                            }}
                        >
                            <Trash2Icon/>
                        </Button>
                    </div>
                </div>
                <div className="mt-3 space-y-1">
                    <CardTitle className="line-clamp-1 text-base">
                        {project.title}
                    </CardTitle>
                    <CardDescription className="line-clamp-2 text-xs">
                        {project.description}
                    </CardDescription>
                </div>
                <div className="flex items-center gap-2 pt-3">
                    <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                        {project.type}
                    </span>
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        {project.createdAt}
                    </span>
                </div>
            </CardHeader>
        </Card>
    );
};
