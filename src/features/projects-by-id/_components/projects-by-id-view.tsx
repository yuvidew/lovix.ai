"use client";

import  { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Sparkles, ArrowLeft, Settings, PanelLeftClose, PanelLeft } from "lucide-react";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { EditorChat } from "./editor-chat";
import { PreviewPanel } from "./preview-panel";

interface ProjectsByIdViewProps {
    projectId: string;
}

export const ProjectsByIdView = ({ projectId }: ProjectsByIdViewProps) => {
    const [isPublished, setIsPublished] = useState(false);
    const [isChatOpen, setIsChatOpen] = useState(true);
    
    // In a real app, this would come from your data
    const projectUrl = `https://lovix.ai/preview/${projectId}`;
    const projectName = "E-commerce Dashboard";

    const handlePublish = () => {
        setIsPublished(true);
        console.log("Publishing project...");
    };

    const handleUnpublish = () => {
        setIsPublished(false);
        console.log("Unpublishing project...");
    };

    return (
        <div className="flex h-screen flex-col overflow-hidden bg-background">
            {/* Top Navigation Bar */}
            <header className="flex h-14 shrink-0 items-center justify-between border-b px-4">
                {/* Left: Back & Logo */}
                <div className="flex items-center gap-3">
                    <Button variant="ghost" size="icon-sm" asChild>
                        <Link href="/projects">
                            <ArrowLeft className="h-4 w-4" />
                        </Link>
                    </Button>
                    <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => setIsChatOpen(!isChatOpen)}
                    >
                        {isChatOpen ? (
                            <PanelLeftClose className="h-4 w-4" />
                        ) : (
                            <PanelLeft className="h-4 w-4" />
                        )}
                    </Button>
                    <div className="flex items-center gap-2">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
                            <Sparkles className="h-4 w-4 text-primary-foreground" />
                        </div>
                        <div>
                            <span className="text-sm font-semibold">{projectName}</span>
                        </div>
                    </div>
                </div>

                {/* Right: Actions */}
                <div className="flex items-center gap-2">
                    <ThemeToggle />
                    <Button variant="ghost" size="icon-sm">
                        <Settings className="h-4 w-4" />
                    </Button>
                </div>
            </header>

            {/* Main Editor Area */}
            <div className="flex flex-1 overflow-hidden">
                {/* Left Panel: Chat */}
                {isChatOpen && (
                    <div className="w-80 shrink-0 border-r lg:w-96">
                        <EditorChat projectId={projectId} />
                    </div>
                )}

                {/* Right Panel: Preview */}
                <div className="flex-1 overflow-hidden">
                    <PreviewPanel
                        projectId={projectId}
                        projectUrl={projectUrl}
                        isPublished={isPublished}
                        onPublish={handlePublish}
                        onUnpublish={handleUnpublish}
                    />
                </div>
            </div>
        </div>
    );
};
