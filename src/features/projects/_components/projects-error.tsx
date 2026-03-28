"use client";

import { Header } from "@/components/layout/header";
import { Button } from "@/components/ui/button";
import { AlertCircle, RefreshCw } from "lucide-react";
import type { FallbackProps } from "react-error-boundary";

export const ProjectsError = ({ error, resetErrorBoundary }: FallbackProps) => {
    const errorMessage = error instanceof Error 
        ? error.message 
        : "Failed to load projects. Please try again.";
    
    return (
        <div className="flex min-h-screen flex-col bg-background">
            <Header />
            <main className="flex flex-1 flex-col items-center justify-center px-4 py-8">
                <div className="flex flex-col items-center text-center">
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-destructive/10">
                        <AlertCircle className="h-8 w-8 text-destructive" />
                    </div>
                    <h2 className="mt-4 text-xl font-semibold">Something went wrong</h2>
                    <p className="mt-2 max-w-md text-muted-foreground">
                        {errorMessage}
                    </p>
                    <Button
                        onClick={resetErrorBoundary}
                        className="mt-6 gap-2"
                    >
                        <RefreshCw className="h-4 w-4" />
                        Try Again
                    </Button>
                </div>
            </main>
        </div>
    );
};
