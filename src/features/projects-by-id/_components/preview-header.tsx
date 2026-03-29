"use client";

import React from "react";
import Link from "next/link";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { ScreenSizeToggle, type ScreenSize } from "./screen-size-toggle";
import { PublishDropdown } from "./publish-dropdown";
import { Eye, Code, ArrowLeft, PanelLeftClose, PanelLeft, Settings, Sparkles } from "lucide-react";

export type PreviewTab = "preview" | "code";

interface PreviewHeaderProps {
    activeTab: PreviewTab;
    onTabChange: (tab: PreviewTab) => void;
    screenSize: ScreenSize;
    onScreenSizeChange: (size: ScreenSize) => void;
    projectUrl: string;
    isPublished?: boolean;
    onPublish?: () => void;
    onUnpublish?: () => void;
    projectName: string;
    isChatOpen: boolean;
    onToggleChat: () => void;
}

export const PreviewHeader = ({
    activeTab,
    onTabChange,
    screenSize,
    onScreenSizeChange,
    projectUrl,
    isPublished,
    onPublish,
    onUnpublish,
    projectName,
    isChatOpen,
    onToggleChat,
}: PreviewHeaderProps) => {
    return (
        <div className="flex h-12 items-center justify-between border-b bg-background px-3">
            {/* Left: Back, Chat Toggle, Project Name */}
            <div className="flex items-center gap-2">
                <Button variant="ghost" size="icon-sm" asChild>
                    <Link href="/projects">
                        <ArrowLeft className="h-4 w-4" />
                    </Link>
                </Button>
                <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={onToggleChat}
                >
                    {isChatOpen ? (
                        <PanelLeftClose className="h-4 w-4" />
                    ) : (
                        <PanelLeft className="h-4 w-4" />
                    )}
                </Button>
                <div className="flex items-center gap-1.5">
                    <div className="flex h-6 w-6 items-center justify-center rounded-md bg-primary">
                        <Sparkles className="h-3 w-3 text-primary-foreground" />
                    </div>
                    <span className="max-w-[140px] truncate text-sm font-semibold">{projectName}</span>
                </div>

                <div className="mx-2 h-5 w-px bg-border" />

                {/* Tabs */}
                <Tabs value={activeTab} onValueChange={(v) => onTabChange(v as PreviewTab)}>
                    <TabsList className="h-8">
                        <TabsTrigger value="preview" className="gap-1.5 text-xs">
                            <Eye className="h-3.5 w-3.5" />
                            Preview
                        </TabsTrigger>
                        <TabsTrigger value="code" className="gap-1.5 text-xs">
                            <Code className="h-3.5 w-3.5" />
                            Code
                        </TabsTrigger>
                    </TabsList>
                </Tabs>
            </div>

            {/* Center: Screen Size (only in preview mode) */}
            <div className="flex items-center gap-4">
                {activeTab === "preview" && (
                    <ScreenSizeToggle
                        value={screenSize}
                        onChange={onScreenSizeChange}
                    />
                )}
            </div>

            {/* Right: Actions + Publish */}
            <div className="flex items-center gap-2">
                <ThemeToggle />
                <Button variant="ghost" size="icon-sm">
                    <Settings className="h-4 w-4" />
                </Button>
                <PublishDropdown
                    projectUrl={projectUrl}
                    isPublished={isPublished}
                    onPublish={onPublish}
                    onUnpublish={onUnpublish}
                />
            </div>
        </div>
    );
};
