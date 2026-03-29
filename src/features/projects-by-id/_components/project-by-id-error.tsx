"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { AlertTriangleIcon, ArrowLeft, RotateCcw } from "lucide-react";

interface ProjectByIdErrorProps {
    error: Error;
    reset: () => void;
}

export const ProjectByIdError = ({ error, reset }: ProjectByIdErrorProps) => {
    return (
        <div className="flex h-screen flex-col overflow-hidden bg-background">
            {/* Top Navigation Bar */}
            <header className="flex h-14 shrink-0 items-center border-b px-4">
                <Button variant="ghost" size="icon-sm" asChild>
                    <Link href="/projects">
                        <ArrowLeft className="h-4 w-4" />
                    </Link>
                </Button>
            </header>

            {/* Error Content */}
            <div className="flex flex-1 flex-col items-center justify-center gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-destructive/10">
                    <AlertTriangleIcon className="h-8 w-8 text-destructive" />
                </div>
                <div className="text-center">
                    <h2 className="text-lg font-semibold">Something went wrong</h2>
                    <p className="mt-1 max-w-md text-sm text-muted-foreground">
                        {error.message || "Failed to load the project. It may have been deleted or you don't have access."}
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <Button variant="outline" asChild>
                        <Link href="/projects">
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Back to Projects
                        </Link>
                    </Button>
                    <Button onClick={reset}>
                        <RotateCcw className="mr-2 h-4 w-4" />
                        Try Again
                    </Button>
                </div>
            </div>
        </div>
    );
};
