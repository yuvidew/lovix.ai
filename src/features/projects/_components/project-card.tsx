"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    Clock,
    ExternalLink,
    MoreHorizontal,
    Pencil,
    Copy,
    Trash2,
    type LucideIcon,
} from "lucide-react";
import type { ViewMode } from "./project-filters";

export interface Project {
    id: number;
    title: string;
    description: string;
    type: string;
    icon: LucideIcon;
    createdAt: string;
    href: string;
}

interface ProjectCardProps {
    project: Project;
    viewMode: ViewMode;
    onOpen?: (project: Project) => void;
    onEdit?: (project: Project) => void;
    onDuplicate?: (project: Project) => void;
    onDelete?: (project: Project) => void;
}

export const ProjectCard = ({
    project,
    viewMode,
    onOpen,
    onEdit,
    onDuplicate,
    onDelete,
}: ProjectCardProps) => {
    if (viewMode === "list") {
        return (
            <Card
                className="group cursor-pointer transition-all hover:shadow-md hover:ring-2 hover:ring-primary/20"
                onClick={() => onOpen?.(project)}
            >
                <div className="flex items-center gap-4 p-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                        <project.icon className="h-6 w-6 text-primary" />
                    </div>
                    <div className="min-w-0 flex-1">
                        <h3 className="truncate text-base font-semibold">{project.title}</h3>
                        <p className="truncate text-sm text-muted-foreground">
                            {project.description}
                        </p>
                    </div>
                    <div className="hidden items-center gap-4 sm:flex">
                        <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
                            {project.type}
                        </span>
                        <span className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Clock className="h-3 w-3" />
                            {project.createdAt}
                        </span>
                    </div>
                    <div className="flex items-center gap-1">
                        <Button
                            variant="ghost"
                            size="icon-xs"
                            className="opacity-0 transition-opacity group-hover:opacity-100"
                            onClick={(e) => {
                                e.stopPropagation();
                                window.open(project.href, "_blank");
                            }}
                        >
                            <ExternalLink className="h-4 w-4" />
                        </Button>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button
                                    variant="ghost"
                                    size="icon-xs"
                                    onClick={(e) => e.stopPropagation()}
                                >
                                    <MoreHorizontal className="h-4 w-4" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => onEdit?.(project)}>
                                    <Pencil className="mr-2 h-4 w-4" />
                                    Edit
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => onDuplicate?.(project)}>
                                    <Copy className="mr-2 h-4 w-4" />
                                    Duplicate
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                    onClick={() => onDelete?.(project)}
                                    className="text-destructive focus:text-destructive"
                                >
                                    <Trash2 className="mr-2 h-4 w-4" />
                                    Delete
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </div>
            </Card>
        );
    }

    return (
        <Card
            className="group cursor-pointer transition-all hover:shadow-md hover:ring-2 hover:ring-primary/20"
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
                            size="icon-xs"
                            className="opacity-0 transition-opacity group-hover:opacity-100"
                            onClick={(e) => {
                                e.stopPropagation();
                                window.open(project.href, "_blank");
                            }}
                        >
                            <ExternalLink className="h-3 w-3" />
                        </Button>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button
                                    variant="ghost"
                                    size="icon-xs"
                                    className="opacity-0 transition-opacity group-hover:opacity-100"
                                    onClick={(e) => e.stopPropagation()}
                                >
                                    <MoreHorizontal className="h-4 w-4" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => onEdit?.(project)}>
                                    <Pencil className="mr-2 h-4 w-4" />
                                    Edit
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => onDuplicate?.(project)}>
                                    <Copy className="mr-2 h-4 w-4" />
                                    Duplicate
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                    onClick={() => onDelete?.(project)}
                                    className="text-destructive focus:text-destructive"
                                >
                                    <Trash2 className="mr-2 h-4 w-4" />
                                    Delete
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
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
