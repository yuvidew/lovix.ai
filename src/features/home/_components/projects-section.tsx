"use client";

import { Button } from "@/components/ui/button";
import {
    LayoutDashboard,
    User,
    KanbanSquare,
    BookOpen,
    type LucideIcon,
} from "lucide-react";
import { ProjectCard } from "./project-card";
import { useRouter } from "next/navigation";



const projectHistory: {
    id: number;
    title: string;
    description: string;
    type: string;
    icon: LucideIcon;
    createdAt: string;
    href: string;
}[] = [
        {
            id: 1,
            title: "E-commerce Dashboard",
            description: "A comprehensive admin panel featuring real-time analytics, inventory tracking, order management, customer insights, and sales reports with interactive charts",
            type: "Dashboard",
            icon: LayoutDashboard,
            createdAt: "2 hours ago",
            href: "/project/1",
        },
        {
            id: 2,
            title: "Portfolio Website",
            description: "A stunning personal portfolio showcasing projects, skills, testimonials, and a contact section with smooth animations and responsive design",
            type: "Landing Page",
            icon: User,
            createdAt: "Yesterday",
            href: "/project/2",
        },
        {
            id: 3,
            title: "Task Management App",
            description: "A feature-rich Kanban board with drag and drop functionality, task assignments, due dates, priority tags, and team collaboration features",
            type: "Web App",
            icon: KanbanSquare,
            createdAt: "3 days ago",
            href: "/project/3",
        },
        {
            id: 4,
            title: "Blog Platform",
            description: "A modern blogging platform with markdown editor, syntax highlighting, categories, tags, comments system, and SEO optimization built-in",
            type: "CMS",
            icon: BookOpen,
            createdAt: "1 week ago",
            href: "/project/4",
        },
    ];

export const ProjectsSection = () => {
    const navigation = useRouter()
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
                    <Button variant="outline" size="sm" onClick={() => navigation.push("/projects")}>
                        View All
                    </Button>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {projectHistory.map((project) => (
                        <ProjectCard
                            key={project.id}
                            id={project.id}
                            title={project.title}
                            description={project.description}
                            type={project.type}
                            icon={project.icon}
                            createdAt={project.createdAt}
                            href={project.href}
                        />
                    ))}
                </div>
            </div>
        </section>
    )
}
