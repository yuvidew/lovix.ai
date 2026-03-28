import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
    Clock,
    ExternalLink,
    MoreHorizontal,
    FolderCode,
    type LucideIcon,
} from "lucide-react";
import { useRouter } from "next/navigation";

interface ProjectCardProps {
    id: string;
    title: string;
    description?: string | null;
    type?: string;
    icon?: LucideIcon;
    createdAt: Date | string;
    href: string;
}

export const ProjectCard = ({ id, title, description, type = "Project", icon: Icon = FolderCode, createdAt, href }: ProjectCardProps) => {
    const router = useRouter();
    
    const formatDate = (date: Date | string) => {
        const d = new Date(date);
        const now = new Date();
        const diffMs = now.getTime() - d.getTime();
        const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
        const diffDays = Math.floor(diffHours / 24);
        
        if (diffHours < 1) return 'Just now';
        if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
        if (diffDays === 1) return 'Yesterday';
        if (diffDays < 7) return `${diffDays} days ago`;
        return d.toLocaleDateString();
    };
    
    return (
        <Card
            key={id}
            className="group cursor-pointer transition-all hover:shadow-md hover:ring-2 hover:ring-primary/20"
            onClick={() => router.push(href)}
        >
            <CardHeader className="p-4">
                <div className="flex items-start justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                        <Icon className="h-6 w-6 text-primary" />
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
                        {title}
                    </CardTitle>
                    <CardDescription className="line-clamp-2 text-xs">
                        {description}
                    </CardDescription>
                </div>
                <div className="flex items-center gap-2 pt-3">
                    <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                        {type}
                    </span>
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        {formatDate(createdAt)}
                    </span>
                </div>
            </CardHeader>
        </Card>
    )
}
