"use client";

import { useState, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Header } from "@/components/layout/header";
import {
    LayoutDashboard,
    User,
    BookOpen,
    ShoppingCart,
    FileCode,
    Smartphone,
    Globe,
    Code,
    type LucideIcon,
} from "lucide-react";

import { ProjectSearch } from "./project-search";
import { ProjectFilters, type SortOption, type ViewMode } from "./project-filters";
import { ProjectCard, type Project } from "./project-card";
import { ProjectPagination } from "./project-pagination";
import { CreateProjectButton } from "./create-project-button";
import { 
    useSuspenseGetProjects, 
} from "../hooks/use-projects";
import { DeleteProjectAlert } from "./delete-project-alert";

// Map database ProjectType to display type and icon
const typeConfig: Record<string, { label: string; icon: LucideIcon }> = {
    WebApp: { label: "Web App", icon: Globe },
    Dashboard: { label: "Dashboard", icon: LayoutDashboard },
    LandingPage: { label: "Landing Page", icon: User },
    Ecommerce: { label: "E-commerce", icon: ShoppingCart },
    CMS: { label: "CMS", icon: BookOpen },
    Mobile: { label: "Mobile", icon: Smartphone },
    API: { label: "API", icon: Code },
    Other: { label: "Other", icon: FileCode },
};

// Map SortOption to API params
const sortMapping: Record<SortOption, { sortBy: 'updatedAt' | 'createdAt' | 'name'; sortOrder: 'asc' | 'desc' }> = {
    newest: { sortBy: 'updatedAt', sortOrder: 'desc' },
    oldest: { sortBy: 'updatedAt', sortOrder: 'asc' },
    'name-asc': { sortBy: 'name', sortOrder: 'asc' },
    'name-desc': { sortBy: 'name', sortOrder: 'desc' },
};

// Type filter mapping
type FilterType = 'all' | 'WebApp' | 'Dashboard' | 'LandingPage' | 'Ecommerce' | 'CMS' | 'Mobile' | 'API' | 'Other';

const ITEMS_PER_PAGE = 6;

// Format relative time
function formatRelativeTime(date: Date): string {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const diffWeeks = Math.floor(diffDays / 7);
    const diffMonths = Math.floor(diffDays / 30);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffWeeks === 1) return "1 week ago";
    if (diffWeeks < 4) return `${diffWeeks} weeks ago`;
    if (diffMonths === 1) return "1 month ago";
    if (diffMonths < 12) return `${diffMonths} months ago`;
    return date.toLocaleDateString();
}

export const ProjectsContent = () => {
    const router = useRouter();
    const [selectedType, setSelectedType] = useState<FilterType>("all");
    const [sortBy, setSortBy] = useState<SortOption>("newest");
    const [viewMode, setViewMode] = useState<ViewMode>("grid");

    // Fetch projects using the hook with suspense
    // Uses deferred search to avoid suspending on every keystroke
    const { data } = useSuspenseGetProjects();


    // Transform DB projects to UI format
    const transformedProjects: Project[] = useMemo(() => {
        return data.projects.map((project) => {
            const config = typeConfig[project.type] || typeConfig.Other;
            return {
                id: project.id,
                title: project.name,
                description: project.description || "",
                type: config.label,
                icon: config.icon,
                createdAt: formatRelativeTime(new Date(project.updatedAt)),
                href: `/projects/${project.id}`,
            };
        });
    }, [data.projects]);


    const handleTypeChange = useCallback((type: string) => {
        setSelectedType(type as FilterType);
    }, []);

    const handleSortChange = useCallback((sort: SortOption) => {
        setSortBy(sort);
    }, []);

    const handleOpenProject = useCallback((project: Project) => {
        router.push(project.href);
    }, [router]);




    return (
        <>
        <DeleteProjectAlert/>
        
        <div className="flex min-h-screen flex-col bg-background">
            <Header />

            <main className="flex-1 px-4 py-8 sm:px-6 lg:px-8">
                <div className="mx-auto max-w-7xl">
                    {/* Page Header */}
                    <div className="mb-8">
                        <h1 className="text-3xl font-bold tracking-tight">Your Projects</h1>
                        <p className="mt-1 text-muted-foreground">
                            Manage and explore all your created websites and apps
                        </p>
                    </div>

                    {/* Toolbar */}
                    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex flex-1 flex-col gap-4 sm:flex-row sm:items-center">
                            <ProjectSearch
                            />
                            <ProjectFilters
                                selectedType={selectedType}
                                onTypeChange={handleTypeChange}
                                sortBy={sortBy}
                                onSortChange={handleSortChange}
                                viewMode={viewMode}
                                onViewModeChange={setViewMode}
                            />
                        </div>
                        <CreateProjectButton />
                    </div>

                    {/* Projects Grid/List */}
                    {transformedProjects.length > 0 ? (
                        <div
                            className={
                                viewMode === "grid"
                                    ? "grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
                                    : "flex flex-col gap-3"
                            }
                        >
                            {transformedProjects.map((project) => (
                                <ProjectCard
                                    key={project.id}
                                    project={project}
                                    viewMode={viewMode}
                                    onOpen={handleOpenProject}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-16">
                            <p className="text-lg font-medium text-muted-foreground">
                                No projects found 
                            </p>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Create your first project to get started
                            </p>
                        </div>
                    )}

                    {/* Pagination */}
                    {data.pagination.totalPages > 0 && (
                        <div className="mt-8">
                            <ProjectPagination
                                currentPage={data.pagination.page}
                                totalPages={data.pagination.totalPages}
                                onPageChange={() => {}}
                                totalItems={data.pagination.totalCount}
                                itemsPerPage={ITEMS_PER_PAGE}
                            />
                        </div>
                    )}
                </div>
            </main>
        </div>
        </>
    );
};
