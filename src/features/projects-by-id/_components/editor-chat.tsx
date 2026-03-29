"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { SendHorizontal, Sparkles, User, Loader2 } from "lucide-react";
import { useTRPC } from "@/trpc/client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useSendMessage } from "../hook/use-project-by-id";

interface EditorChatProps {
    projectId: string;
    conversationId?: string;
    currentCode: string | null;
    onCodeUpdate: (code: string) => void;
    onStreamingChange: (isStreaming: boolean) => void;
}

export const EditorChat = ({ 
    projectId, 
    conversationId, 
    currentCode, 
    onCodeUpdate, 
    onStreamingChange 
}: EditorChatProps) => {
    const [message, setMessage] = useState("");
    const [isGenerating, setIsGenerating] = useState(false);
    const [streamingContent, setStreamingContent] = useState("");
    const scrollRef = useRef<HTMLDivElement>(null);
    const trpc = useTRPC();
    const queryClient = useQueryClient();

    // Get project to find conversation ID if not provided
    const { data: project } = useQuery(
        trpc.projects.getById.queryOptions({ projectId })
    );

    const activeConversationId = conversationId || project?.conversations[0]?.id;

    // Get messages for the conversation
    const { data: messages, isLoading: isLoadingMessages } = useQuery({
        ...trpc.projects.getMessages.queryOptions({ 
            conversationId: activeConversationId! 
        }),
        enabled: !!activeConversationId,
    });

    const {mutateAsync: sendMessage, isPending: isSendingMessage} = useSendMessage();


    // Save generated code mutation
    const saveGeneratedCodeMutation = useMutation(
        trpc.projects.saveGeneratedCode.mutationOptions({
            onSuccess: () => {
                queryClient.invalidateQueries({ 
                    queryKey: trpc.projects.getMessages.queryKey({ 
                        conversationId: activeConversationId! 
                    }) 
                });
            },
        })
    );

    // Auto scroll to bottom when messages change
    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages, streamingContent]);

    // Auto-trigger AI generation for unanswered user messages (e.g., after home chat redirect)
    const hasTriggeredAutoGen = useRef(false);
    useEffect(() => {
        if (
            !hasTriggeredAutoGen.current &&
            messages &&
            messages.length > 0 &&
            activeConversationId &&
            !isGenerating
        ) {
            const lastMsg = messages[messages.length - 1];
            // If last message is from user and there's no assistant reply, auto-generate
            if (lastMsg.role === "user" && !messages.some(m => m.role === "assistant")) {
                hasTriggeredAutoGen.current = true;
                generateAIResponse(lastMsg.content);
            }
        }
    }, [messages, activeConversationId, isGenerating]);

    const generateAIResponse = useCallback(async (prompt: string) => {
        if (!activeConversationId) return;

        setIsGenerating(true);
        setStreamingContent("");
        onStreamingChange(true);

        try {
            const response = await fetch("/api/chat", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    prompt,
                    currentCode: currentCode,
                }),
            });

            if (!response.ok) {
                throw new Error("Failed to generate response");
            }

            const reader = response.body?.getReader();
            if (!reader) throw new Error("No stream reader");

            const decoder = new TextDecoder();
            let fullText = "";
            let lastUpdateTime = 0;
            const UPDATE_INTERVAL = 150; // ms - throttle preview updates

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;

                const chunk = decoder.decode(value, { stream: true });
                fullText += chunk;
                setStreamingContent(fullText);

                // Throttle preview updates to avoid overwhelming the iframe
                const now = Date.now();
                if (now - lastUpdateTime >= UPDATE_INTERVAL) {
                    onCodeUpdate(fullText);
                    lastUpdateTime = now;
                }
            }

            // Final update with complete code
            onCodeUpdate(fullText);

            await saveGeneratedCodeMutation.mutateAsync({
                conversationId: activeConversationId,
                projectId,
                content: "Here's the generated website based on your request.",
                code: fullText,
            });

            setStreamingContent("");
        } catch (error) {
            console.error("Error generating response:", error);
            setStreamingContent("");
        } finally {
            setIsGenerating(false);
            onStreamingChange(false);
        }
    }, [activeConversationId, currentCode, projectId, saveGeneratedCodeMutation, onCodeUpdate, onStreamingChange]);

    const handleSubmit = useCallback(async (e: React.FormEvent) => {
        e.preventDefault();
        const trimmed = message.trim();
        if (!trimmed || !activeConversationId || isGenerating) return;

        setMessage("");

        try {
            // 1. Save user message
            await sendMessage({
                conversationId: activeConversationId,
                content: trimmed,
            });

            // 2. Generate AI response
            await generateAIResponse(trimmed);
        } catch (error) {
            console.error("Error:", error);
        }
    }, [message, activeConversationId, isGenerating, sendMessage, generateAIResponse]);

    return (
        <div className="flex h-full flex-col">
            {/* Chat Header */}
            <div className="border-b px-4 py-3">
                <h2 className="font-semibold">Chat</h2>
                <p className="text-xs text-muted-foreground">
                    Describe what you want to build
                </p>
            </div>

            {/* Messages */}
            <ScrollArea className="flex-1 p-4" ref={scrollRef}>
                <div className="space-y-4">
                    {isLoadingMessages ? (
                        <div className="flex items-center justify-center py-8">
                            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                        </div>
                    ) : messages && messages.length > 0 ? (
                        messages.map((msg) => (
                            <div
                                key={msg.id}
                                className={`flex gap-3 ${
                                    msg.role === "user" ? "flex-row-reverse" : ""
                                }`}
                            >
                                <Avatar className="h-8 w-8 shrink-0">
                                    {msg.role === "assistant" ? (
                                        <AvatarFallback className="bg-primary text-primary-foreground">
                                            <Sparkles className="h-4 w-4" />
                                        </AvatarFallback>
                                    ) : (
                                        <>
                                            <AvatarImage src="https://github.com/shadcn.png" />
                                            <AvatarFallback>
                                                <User className="h-4 w-4" />
                                            </AvatarFallback>
                                        </>
                                    )}
                                </Avatar>
                                <div
                                    className={`max-w-[80%] rounded-lg px-3 py-2 text-sm ${
                                        msg.role === "user"
                                            ? "bg-primary text-primary-foreground"
                                            : "bg-muted"
                                    }`}
                                >
                                    {msg.content}
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="flex items-center justify-center py-8 text-muted-foreground">
                            <p>Start a conversation...</p>
                        </div>
                    )}

                    {/* Streaming AI response indicator */}
                    {isGenerating && (
                        <div className="flex gap-3">
                            <Avatar className="h-8 w-8 shrink-0">
                                <AvatarFallback className="bg-primary text-primary-foreground">
                                    <Sparkles className="h-4 w-4" />
                                </AvatarFallback>
                            </Avatar>
                            <div className="max-w-[80%] rounded-lg bg-muted px-3 py-2 text-sm">
                                <div className="flex items-center gap-2">
                                    <Loader2 className="h-3 w-3 animate-spin" />
                                    <span className="text-muted-foreground">
                                        Generating website...
                                    </span>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </ScrollArea>

            {/* Input */}
            <div className="border-t p-4">
                <form onSubmit={handleSubmit} className="relative">
                    <Textarea
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Describe what you want to build..."
                        className="min-h-20 resize-none pr-12"
                        disabled={isGenerating}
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
                        className="absolute bottom-2 right-2"
                        disabled={!message.trim() || isGenerating}
                    >
                        {isGenerating ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                            <SendHorizontal className="h-4 w-4" />
                        )}
                    </Button>
                </form>
            </div>
        </div>
    );
};
