"use client";

import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import {
    Sparkles,
    Clock,
    ExternalLink,
    MoreHorizontal,
    LayoutDashboard,
    User,
    KanbanSquare,
    BookOpen,
    type LucideIcon,
} from "lucide-react";
import { ChatSection } from "./chat-section";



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

export const HomeView = () => {


    return (
        <div className="flex min-h-screen flex-col bg-background">
            {/* Header */}
            <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/60">
                <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
                    {/* Logo */}
                    <div className="flex items-center gap-2">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
                            <Sparkles className="h-5 w-5 text-primary-foreground" />
                        </div>
                        <span className="text-xl font-bold tracking-tight">lovix.ai</span>
                    </div>

                    {/* User Section */}
                    <div className="flex items-center gap-3">
                        <ThemeToggle />
                        <span className="hidden text-sm font-medium text-muted-foreground sm:block">
                            John Doe
                        </span>
                        <Avatar>
                            <AvatarImage src="https://github.com/shadcn.png" alt="User" />
                            <AvatarFallback>JD</AvatarFallback>
                        </Avatar>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="flex flex-1 flex-col">
                {/* Chat Section */}
                <ChatSection/>

                {/* Project History Section */}
                <section className="border-t bg-muted/30 px-4 py-12">
                    <div className="mx-auto max-w-7xl">
                        <div className="mb-8 flex items-center justify-between">
                            <div>
                                <h2 className="text-2xl font-bold tracking-tight">Your Creations</h2>
                                <p className="mt-1 text-muted-foreground">
                                    Recent websites and apps you&apos;ve built
                                </p>
                            </div>
                            <Button variant="outline" size="sm">
                                View All
                            </Button>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            {projectHistory.map((project) => (
                                <Card
                                    key={project.id}
                                    className="group cursor-pointer transition-all hover:shadow-md hover:ring-2 hover:ring-primary/20"
                                    onClick={() => {
                                        window.location.href = project.href;
                                    }}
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
                                                        // Open in new tab
                                                    }}
                                                >
                                                    <ExternalLink className="h-3 w-3" />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="icon-xs"
                                                    className="opacity-0 transition-opacity group-hover:opacity-100"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        // Show options menu
                                                    }}
                                                >
                                                    <MoreHorizontal className="h-4 w-4" />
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
                            ))}
                        </div>
                    </div>
                </section>
            </main>
        </div>
    );
};
