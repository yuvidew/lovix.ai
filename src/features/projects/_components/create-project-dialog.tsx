"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import {  SendHorizontal, Loader2 } from "lucide-react";
import { useStartChat } from "@/features/home/hooks/use-home";

interface CreateProjectDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export const CreateProjectDialog = ({ open, onOpenChange }: CreateProjectDialogProps) => {
    const [prompt, setPrompt] = useState("");
    const {mutate: onStartChat, isPending, isError, error} = useStartChat();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!prompt.trim()) return;
        onStartChat({ message: prompt.trim() }, {
                onSuccess: () => {
                    setPrompt("");
                    onOpenChange(false);
                }
        });
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSubmit(e);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[85vh] overflow-hidden flex flex-col">
                <DialogHeader>
                    
                    <DialogTitle className="text-left text-xl">
                        Create a New Project
                    </DialogTitle>
                    <DialogDescription className="text-left">
                        Describe what you want to build and AI will generate it for you
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="mt-4 min-h-0 flex flex-col overflow-hidden">
                    <div className="relative">
                        <Textarea
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder="e.g., Build a modern e-commerce dashboard with analytics, product management, and order tracking..."
                            className="min-h-32 max-h-[40vh] w-full resize-none overflow-y-auto pr-12 custom-scrollbar"
                            disabled={isPending}
                            autoFocus
                        />
                        <Button
                            type="submit"
                            size="icon"
                            className="absolute bottom-2 right-2"
                            disabled={!prompt.trim() || isPending}
                        >
                            {isPending ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                                <SendHorizontal className="h-4 w-4" />
                            )}
                        </Button>
                    </div>

                    {isError && (
                        <p className="mt-2 text-sm text-destructive">
                            {error?.message || 'Failed to start chat. Please try again.'}
                        </p>
                    )}

                    {isPending && (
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
                                disabled={isPending}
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
