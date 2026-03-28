"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Filter, SortAsc, LayoutGrid, List } from "lucide-react";
import { useProjectsParams } from "../hooks/use-projects-params";

export type ProjectType = "all" | "WebApp" | "Dashboard" | "LandingPage" | "Ecommerce" | "CMS" | "Mobile" | "API" | "Other";
export type SortOption = "newest" | "oldest" | "name-asc" | "name-desc";
export type ViewMode = "grid" | "list";

interface ProjectFiltersProps {
    selectedType: string;
    onTypeChange: (type: string) => void;
    sortBy: SortOption;
    onSortChange: (sort: SortOption) => void;
    viewMode: ViewMode;
    onViewModeChange: (mode: ViewMode) => void;
}

const projectTypes: { value: ProjectType; label: string }[] = [
    { value: "all", label: "All Types" },
    { value: "WebApp", label: "Web App" },
    { value: "Dashboard", label: "Dashboard" },
    { value: "LandingPage", label: "Landing Page" },
    { value: "Ecommerce", label: "E-commerce" },
    { value: "CMS", label: "CMS" },
    { value: "Mobile", label: "Mobile" },
    { value: "API", label: "API" },
    { value: "Other", label: "Other" },
];

const sortOptions: { value: SortOption; label: string }[] = [
    { value: "newest", label: "Newest First" },
    { value: "oldest", label: "Oldest First" },
    { value: "name-asc", label: "Name (A-Z)" },
    { value: "name-desc", label: "Name (Z-A)" },
];

function getTypeLabel(type: string): string {
    const found = projectTypes.find(t => t.value === type);
    return found ? found.label : "All Types";
}

export const ProjectFilters = ({
    selectedType,
    onTypeChange,
    sortBy,
    onSortChange,
    viewMode,
    onViewModeChange,
}: ProjectFiltersProps) => {


    return (
        <div className="flex flex-wrap items-center gap-2">


            {/* Sort */}
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="outline" className="gap-2">
                        <SortAsc className="h-4 w-4" />
                        Sort
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start">
                    <DropdownMenuLabel>Sort By</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    {sortOptions.map((option) => (
                        <DropdownMenuItem
                            key={option.value}
                            onClick={() => onSortChange(option.value)}
                            className={sortBy === option.value ? "bg-accent" : ""}
                        >
                            {option.label}
                        </DropdownMenuItem>
                    ))}
                </DropdownMenuContent>
            </DropdownMenu>

            {/* View Mode Toggle */}
            <div className="flex items-center rounded-lg border">
                <Button
                    variant={viewMode === "grid" ? "secondary" : "ghost"}
                    
                    onClick={() => onViewModeChange("grid")}
                    className="rounded-r-none"
                >
                    <LayoutGrid className="h-4 w-4" />
                </Button>
                <Button
                    variant={viewMode === "list" ? "secondary" : "ghost"}
                    
                    onClick={() => onViewModeChange("list")}
                    className="rounded-l-none"
                >
                    <List className="h-4 w-4" />
                </Button>
            </div>
        </div>
    );
};
