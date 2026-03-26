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

export type ProjectType = "all" | "Dashboard" | "Landing Page" | "Web App" | "CMS" | "E-commerce";
export type SortOption = "newest" | "oldest" | "name-asc" | "name-desc";
export type ViewMode = "grid" | "list";

interface ProjectFiltersProps {
    selectedType: ProjectType;
    onTypeChange: (type: ProjectType) => void;
    sortBy: SortOption;
    onSortChange: (sort: SortOption) => void;
    viewMode: ViewMode;
    onViewModeChange: (mode: ViewMode) => void;
}

const projectTypes: ProjectType[] = ["all", "Dashboard", "Landing Page", "Web App", "CMS", "E-commerce"];
const sortOptions: { value: SortOption; label: string }[] = [
    { value: "newest", label: "Newest First" },
    { value: "oldest", label: "Oldest First" },
    { value: "name-asc", label: "Name (A-Z)" },
    { value: "name-desc", label: "Name (Z-A)" },
];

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
            {/* Type Filter */}
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm" className="gap-2">
                        <Filter className="h-4 w-4" />
                        {selectedType === "all" ? "All Types" : selectedType}
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start">
                    <DropdownMenuLabel>Project Type</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    {projectTypes.map((type) => (
                        <DropdownMenuItem
                            key={type}
                            onClick={() => onTypeChange(type)}
                            className={selectedType === type ? "bg-accent" : ""}
                        >
                            {type === "all" ? "All Types" : type}
                        </DropdownMenuItem>
                    ))}
                </DropdownMenuContent>
            </DropdownMenu>

            {/* Sort */}
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm" className="gap-2">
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
                    size="icon-sm"
                    onClick={() => onViewModeChange("grid")}
                    className="rounded-r-none"
                >
                    <LayoutGrid className="h-4 w-4" />
                </Button>
                <Button
                    variant={viewMode === "list" ? "secondary" : "ghost"}
                    size="icon-sm"
                    onClick={() => onViewModeChange("list")}
                    className="rounded-l-none"
                >
                    <List className="h-4 w-4" />
                </Button>
            </div>
        </div>
    );
};
