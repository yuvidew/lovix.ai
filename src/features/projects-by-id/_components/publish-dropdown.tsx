"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { ChevronDown, Globe, Copy, Check, ExternalLink, Settings } from "lucide-react";

interface PublishDropdownProps {
    projectUrl: string;
    isPublished?: boolean;
    onPublish?: () => void;
    onUnpublish?: () => void;
}

export const PublishDropdown = ({
    projectUrl,
    isPublished = false,
    onPublish,
    onUnpublish,
}: PublishDropdownProps) => {
    const [copied, setCopied] = useState(false);

    const handleCopyUrl = () => {
        navigator.clipboard.writeText(projectUrl);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleOpenUrl = () => {
        window.open(projectUrl, "_blank");
    };

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant={isPublished ? "default" : "outline"} className="gap-2">
                    <Globe className="h-4 w-4" />
                    {isPublished ? "Published" : "Publish"}
                    <ChevronDown className="h-4 w-4" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80">
                <DropdownMenuLabel>Publish Settings</DropdownMenuLabel>
                <DropdownMenuSeparator />
                
                {/* URL Section */}
                <div className="p-2">
                    <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
                        Project URL
                    </label>
                    <div className="flex gap-2">
                        <Input
                            value={projectUrl}
                            readOnly
                            className="h-8 text-xs"
                        />
                        <Button
                            variant="outline"
                            size="icon-sm"
                            onClick={handleCopyUrl}
                        >
                            {copied ? (
                                <Check className="h-3 w-3 text-green-500" />
                            ) : (
                                <Copy className="h-3 w-3" />
                            )}
                        </Button>
                        <Button
                            variant="outline"
                            size="icon-sm"
                            onClick={handleOpenUrl}
                        >
                            <ExternalLink className="h-3 w-3" />
                        </Button>
                    </div>
                </div>

                <DropdownMenuSeparator />

                {isPublished ? (
                    <>
                        <DropdownMenuItem onClick={onPublish}>
                            <Globe className="mr-2 h-4 w-4" />
                            Update Published Version
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={onUnpublish} className="text-destructive">
                            <Globe className="mr-2 h-4 w-4" />
                            Unpublish
                        </DropdownMenuItem>
                    </>
                ) : (
                    <DropdownMenuItem onClick={onPublish}>
                        <Globe className="mr-2 h-4 w-4" />
                        Publish to Web
                    </DropdownMenuItem>
                )}

                <DropdownMenuSeparator />
                <DropdownMenuItem>
                    <Settings className="mr-2 h-4 w-4" />
                    Domain Settings
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
};
