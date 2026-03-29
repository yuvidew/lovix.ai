"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
    SendHorizontal,
    ListTodo,
    ShoppingCart,
    Palette,
    Smartphone,
    PenTool,
    Monitor,
    Loader2,
} from "lucide-react";
import { useStartChat } from "../hooks/use-home";

const suggestions = [
    { icon: ListTodo, label: "Build Todo List", prompt: "Help me build a fully functional todo list app with features like adding, editing, deleting tasks, marking as complete, filtering by status, drag and drop reordering, and local storage persistence" },
    { icon: ShoppingCart, label: "E-commerce Site", prompt: "Create a modern e-commerce website with product listings, shopping cart, checkout flow, user authentication, product search and filtering, wishlist functionality, and responsive design" },
    { icon: Monitor, label: "Portfolio Site", prompt: "Create a stunning portfolio website showcasing my projects with smooth animations, dark/light theme toggle, contact form, skills section, testimonials, and a responsive gallery layout" },
    { icon: Palette, label: "Landing Page", prompt: "Design a modern landing page with hero section, features grid, pricing table, testimonials carousel, FAQ accordion, newsletter signup, and call-to-action buttons with smooth scroll navigation" },
    { icon: Smartphone, label: "Mobile UI", prompt: "Design a mobile-first responsive UI with bottom navigation, swipeable cards, pull-to-refresh functionality, skeleton loading states, and touch-friendly interactive elements" },
    { icon: PenTool, label: "Contact Form", prompt: "Create a beautiful contact form with real-time validation, character counter, file upload support, success/error animations, spam protection, and email notification integration" },
];

export const ChatSection = () => {
    const [message, setMessage] = useState("");
    const {mutate: onStartChat, isPending, isError, error} = useStartChat();

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (message.trim() && !isPending) {
            onStartChat({ message: message.trim() });
        }
    };

    const handleSuggestionClick = (prompt: string) => {
        setMessage(prompt);
    };
    return (
        <section className="flex min-h-[80vh] flex-1 flex-col items-center justify-center px-4 py-16">
            <div className="w-full max-w-2xl space-y-8">
                {/* Welcome Text */}
                <div className="text-center">
                    <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                        How can I help you today?
                    </h1>
                    <p className="mt-2 text-muted-foreground">
                        Start a conversation or choose from the suggestions below
                    </p>
                </div>

                {/* Chat Input */}
                <form onSubmit={handleSubmit} className="relative">
                    <div className="relative rounded-xl border bg-card shadow-sm">
                        <Textarea
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            placeholder="Ask me anything..."
                            className="custom-scrollbar min-h-40 max-h-60 resize-none overflow-y-auto border-0 pr-14 focus-visible:ring-0"
                            disabled={isPending}
                            onKeyDown={(e) => {
                                if (e.key === "Enter" && !e.shiftKey) {
                                    e.preventDefault();
                                    handleSubmit(e);
                                }
                            }}
                        />
                        <Button
                            type="submit"
                            size="icon"
                            className="absolute bottom-3 right-3"
                            disabled={!message.trim() || isPending}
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
                </form>

                {/* Suggestions */}
                <div className="space-y-3">
                    <p className="text-center text-sm text-muted-foreground">
                        Try one of these suggestions
                    </p>
                    <div className="flex flex-wrap justify-center gap-2">
                        {suggestions.map((suggestion) => (
                            <Button
                                key={suggestion.label}
                                variant="outline"
                                size="sm"
                                className="gap-2"
                                disabled={isPending}
                                onClick={() => handleSuggestionClick(suggestion.prompt)}
                            >
                                <suggestion.icon className="h-4 w-4" />
                                {suggestion.label}
                            </Button>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    )
}
