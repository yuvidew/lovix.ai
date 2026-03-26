"use client";

import React from "react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScreenSizeToggle, type ScreenSize } from "./screen-size-toggle";
import { PublishDropdown } from "./publish-dropdown";
import { Eye, Code } from "lucide-react";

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
}: PreviewHeaderProps) => {
    return (
        <div className="flex h-14 items-center justify-between border-b bg-background px-4">
            {/* Left: Tabs */}
            <Tabs value={activeTab} onValueChange={(v) => onTabChange(v as PreviewTab)}>
                <TabsList>
                    <TabsTrigger value="preview" className="gap-2">
                        <Eye className="h-4 w-4" />
                        Preview
                    </TabsTrigger>
                    <TabsTrigger value="code" className="gap-2">
                        <Code className="h-4 w-4" />
                        Code
                    </TabsTrigger>
                </TabsList>
            </Tabs>

            {/* Center: Screen Size (only in preview mode) */}
            <div className="flex items-center gap-4">
                {activeTab === "preview" && (
                    <ScreenSizeToggle
                        value={screenSize}
                        onChange={onScreenSizeChange}
                    />
                )}
            </div>

            {/* Right: Publish */}
            <PublishDropdown
                projectUrl={projectUrl}
                isPublished={isPublished}
                onPublish={onPublish}
                onUnpublish={onUnpublish}
            />
        </div>
    );
};
