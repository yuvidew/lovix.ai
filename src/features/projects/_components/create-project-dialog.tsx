"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Sparkles, SendHorizontal, Loader2 } from "lucide-react";

interface CreateProjectDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export const CreateProjectDialog = ({ open, onOpenChange }: CreateProjectDialogProps) => {
    const router = useRouter();
    const [prompt, setPrompt] = useState("");
    const [isCreating, setIsCreating] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!prompt.trim() || isCreating) return;

        setIsCreating(true);

        // Simulate project creation - in real app, this would be an API call
        // that creates the project and returns the project ID
        await new Promise((resolve) => setTimeout(resolve, 1500));

        // Generate a random project ID (in real app, this comes from the backend)
        const newProjectId = Date.now().toString();

        // Store the initial prompt in sessionStorage so the project page can access it
        sessionStorage.setItem(`project_${newProjectId}_prompt`, prompt);

        // Close dialog and redirect to project page
        onOpenChange(false);
        setPrompt("");
        setIsCreating(false);
        
        router.push(`/projects/${newProjectId}`);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSubmit(e);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                    <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                        <Sparkles className="h-6 w-6 text-primary" />
                    </div>
                    <DialogTitle className="text-center text-xl">
                        Create a New Project
                    </DialogTitle>
                    <DialogDescription className="text-center">
                        Describe what you want to build and AI will generate it for you
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="mt-4">
                    <div className="relative">
                        <Textarea
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder="e.g., Build a modern e-commerce dashboard with analytics, product management, and order tracking..."
                            className="min-h-32 resize-none pr-12"
                            disabled={isCreating}
                            autoFocus
                        />
                        <Button
                            type="submit"
                            size="icon"
                            className="absolute bottom-2 right-2"
                            disabled={!prompt.trim() || isCreating}
                        >
                            {isCreating ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                                <SendHorizontal className="h-4 w-4" />
                            )}
                        </Button>
                    </div>

                    {isCreating && (
                        <p className="mt-3 text-center text-sm text-muted-foreground">
                            Creating your project...
                        </p>
                    )}

                    <div className="mt-4 flex flex-wrap gap-2">
                        <p className="w-full text-xs text-muted-foreground">Try one of these:</p>
                        {[
                            {
                                label: "E-commerce website",
                                prompt: "Build a modern e-commerce website with product catalog, shopping cart, checkout flow, user authentication, order history, and responsive design with dark mode support",
                            },
                            {
                                label: "Portfolio site",
                                prompt: "Build a creative developer portfolio with hero section, about me, skills showcase, project gallery with filtering, testimonials, contact form, and smooth scroll animations",
                            },
                            {
                                label: "Dashboard UI",
                                prompt: "Build an admin dashboard with sidebar navigation, analytics charts, data tables with sorting and pagination, user management, notifications, and a clean modern design",
                            },
                            {
                                label: "Landing page",
                                prompt: "Build a SaaS landing page with hero section, feature highlights, pricing tiers, customer testimonials, FAQ accordion, newsletter signup, and a compelling call-to-action",
                            },
                        ].map((suggestion) => (
                            <Button
                                key={suggestion.label}
                                type="button"
                                variant="outline"
                                size="sm"
                                className="text-xs"
                                onClick={() => setPrompt(suggestion.prompt)}
                                disabled={isCreating}
                            >
                                {suggestion.label}
                            </Button>
                        ))}
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
};
