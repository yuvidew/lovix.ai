"use client";

import React, { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Header } from "@/components/layout/header";
import {
    LayoutDashboard,
    User,
    KanbanSquare,
    BookOpen,
    ShoppingCart,
    FileCode,
    Palette,
    Globe,
} from "lucide-react";

import { ProjectSearch } from "./project-search";
import { ProjectFilters, type ProjectType, type SortOption, type ViewMode } from "./project-filters";
import { ProjectCard, type Project } from "./project-card";
import { ProjectPagination } from "./project-pagination";
import { CreateProjectButton } from "./create-project-button";

// Sample data - replace with actual data fetching
const sampleProjects: Project[] = [
    {
        id: 1,
        title: "E-commerce Dashboard",
        description: "A comprehensive admin panel featuring real-time analytics, inventory tracking, order management, customer insights, and sales reports with interactive charts",
        type: "Dashboard",
        icon: LayoutDashboard,
        createdAt: "2 hours ago",
        href: "/projects/1",
    },
    {
        id: 2,
        title: "Portfolio Website",
        description: "A stunning personal portfolio showcasing projects, skills, testimonials, and a contact section with smooth animations and responsive design",
        type: "Landing Page",
        icon: User,
        createdAt: "Yesterday",
        href: "/projects/2",
    },
    {
        id: 3,
        title: "Task Management App",
        description: "A feature-rich Kanban board with drag and drop functionality, task assignments, due dates, priority tags, and team collaboration features",
        type: "Web App",
        icon: KanbanSquare,
        createdAt: "3 days ago",
        href: "/projects/3",
    },
    {
        id: 4,
        title: "Blog Platform",
        description: "A modern blogging platform with markdown editor, syntax highlighting, categories, tags, comments system, and SEO optimization built-in",
        type: "CMS",
        icon: BookOpen,
        createdAt: "1 week ago",
        href: "/projects/4",
    },
    {
        id: 5,
        title: "Online Store",
        description: "Full-featured e-commerce platform with product catalog, shopping cart, checkout flow, payment integration, and order tracking",
        type: "E-commerce",
        icon: ShoppingCart,
        createdAt: "2 weeks ago",
        href: "/projects/5",
    },
    {
        id: 6,
        title: "Documentation Site",
        description: "Clean and organized documentation website with search functionality, code examples, and interactive API reference",
        type: "CMS",
        icon: FileCode,
        createdAt: "3 weeks ago",
        href: "/projects/6",
    },
    {
        id: 7,
        title: "SaaS Landing Page",
        description: "High-converting landing page with hero section, feature highlights, pricing tables, testimonials, and newsletter signup",
        type: "Landing Page",
        icon: Palette,
        createdAt: "1 month ago",
        href: "/projects/7",
    },
    {
        id: 8,
        title: "Analytics Dashboard",
        description: "Data visualization dashboard with charts, graphs, real-time metrics, custom reports, and export functionality",
        type: "Dashboard",
        icon: LayoutDashboard,
        createdAt: "1 month ago",
        href: "/projects/8",
    },
    {
        id: 9,
        title: "Company Website",
        description: "Professional corporate website with about page, services, team section, blog, and contact form",
        type: "Landing Page",
        icon: Globe,
        createdAt: "2 months ago",
        href: "/projects/9",
    },
];

const ITEMS_PER_PAGE = 6;

export const ProjectView = () => {
    const router = useRouter();
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedType, setSelectedType] = useState<ProjectType>("all");
    const [sortBy, setSortBy] = useState<SortOption>("newest");
    const [viewMode, setViewMode] = useState<ViewMode>("grid");
    const [currentPage, setCurrentPage] = useState(1);

    // Filter and sort projects
    const filteredProjects = useMemo(() => {
        let result = [...sampleProjects];

        // Search filter
        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            result = result.filter(
                (project) =>
                    project.title.toLowerCase().includes(query) ||
                    project.description.toLowerCase().includes(query) ||
                    project.type.toLowerCase().includes(query)
            );
        }

        // Type filter
        if (selectedType !== "all") {
            result = result.filter((project) => project.type === selectedType);
        }

        // Sort
        switch (sortBy) {
            case "name-asc":
                result.sort((a, b) => a.title.localeCompare(b.title));
                break;
            case "name-desc":
                result.sort((a, b) => b.title.localeCompare(a.title));
                break;
            case "oldest":
                result.reverse();
                break;
            case "newest":
            default:
                // Already sorted by newest
                break;
        }

        return result;
    }, [searchQuery, selectedType, sortBy]);

    // Paginate
    const totalPages = Math.ceil(filteredProjects.length / ITEMS_PER_PAGE);
    const paginatedProjects = useMemo(() => {
        const start = (currentPage - 1) * ITEMS_PER_PAGE;
        return filteredProjects.slice(start, start + ITEMS_PER_PAGE);
    }, [filteredProjects, currentPage]);

    // Reset to page 1 when filters change
    const handleSearchChange = (value: string) => {
        setSearchQuery(value);
        setCurrentPage(1);
    };

    const handleTypeChange = (type: ProjectType) => {
        setSelectedType(type);
        setCurrentPage(1);
    };

    const handleSortChange = (sort: SortOption) => {
        setSortBy(sort);
        setCurrentPage(1);
    };

    const handleOpenProject = (project: Project) => {
        router.push(project.href);
    };

    const handleEditProject = (project: Project) => {
        console.log("Edit project:", project.id);
    };

    const handleDuplicateProject = (project: Project) => {
        console.log("Duplicate project:", project.id);
    };

    const handleDeleteProject = (project: Project) => {
        console.log("Delete project:", project.id);
    };

    return (
        <div className="flex min-h-screen flex-col bg-background">
            {/* Header */}
            <Header />

            {/* Main Content */}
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
                                value={searchQuery}
                                onChange={handleSearchChange}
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
                    {paginatedProjects.length > 0 ? (
                        <div
                            className={
                                viewMode === "grid"
                                    ? "grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
                                    : "flex flex-col gap-3"
                            }
                        >
                            {paginatedProjects.map((project) => (
                                <ProjectCard
                                    key={project.id}
                                    project={project}
                                    viewMode={viewMode}
                                    onOpen={handleOpenProject}
                                    onEdit={handleEditProject}
                                    onDuplicate={handleDuplicateProject}
                                    onDelete={handleDeleteProject}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-16">
                            <p className="text-lg font-medium text-muted-foreground">
                                No projects found
                            </p>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Try adjusting your search or filters
                            </p>
                        </div>
                    )}

                    {/* Pagination */}
                    <div className="mt-8">
                        <ProjectPagination
                            currentPage={currentPage}
                            totalPages={totalPages}
                            onPageChange={setCurrentPage}
                            totalItems={filteredProjects.length}
                            itemsPerPage={ITEMS_PER_PAGE}
                        />
                    </div>
                </div>
            </main>
        </div>
    );
};
