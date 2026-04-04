"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { SendHorizontal, Sparkles, User, Loader2, ChevronDown, ChevronUp } from "lucide-react";
import { useTRPC } from "@/trpc/client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useSendMessage, useSaveGeneratedCode } from "../hook/use-project-by-id";

const MAX_CONTENT_LENGTH = 150;

const MessageContent = ({ content, role }: { content: string; role: string }) => {
    const [isExpanded, setIsExpanded] = useState(false);
    const [canScroll, setCanScroll] = useState(false);
    const [isAtBottom, setIsAtBottom] = useState(false);
    const scrollContainerRef = useRef<HTMLDivElement>(null);
    const isLong = content.length > MAX_CONTENT_LENGTH;

    useEffect(() => {
        const el = scrollContainerRef.current;
        if (!el || !isExpanded) return;

        const checkScroll = () => {
            const hasScroll = el.scrollHeight > el.clientHeight;
            setCanScroll(hasScroll);
            setIsAtBottom(el.scrollTop + el.clientHeight >= el.scrollHeight - 4);
        };

        checkScroll();
        el.addEventListener("scroll", checkScroll);
        return () => el.removeEventListener("scroll", checkScroll);
    }, [isExpanded, content]);

    if (!isLong) return <p className="whitespace-pre-wrap wrap-break-word">{content}</p>;

    return (
        <div className="overflow-hidden">
            <div className="relative">
                <div
                    ref={scrollContainerRef}
                    className={isExpanded ? "max-h-40 overflow-y-auto overflow-x-hidden custom-scrollbar" : ""}
                >
                    <p className="whitespace-pre-wrap wrap-break-word">
                        {isExpanded ? content : `${content.slice(0, MAX_CONTENT_LENGTH)}...`}
                    </p>
                </div>
                {/* Scroll fade indicator */}
                {isExpanded && canScroll && !isAtBottom && (
                    <div
                        className={`pointer-events-none absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t ${
                            role === "user" ? "from-primary" : "from-muted"
                        } to-transparent`}
                    />
                )}
            </div>
            <button
                type="button"
                onClick={() => setIsExpanded(!isExpanded)}
                className={`mt-1.5 flex items-center gap-0.5 text-xs font-medium ${
                    role === "user" 
                        ? "text-primary-foreground/80 hover:text-primary-foreground" 
                        : "text-muted-foreground hover:text-foreground"
                }`}
            >
                {isExpanded ? (
                    <>Read less <ChevronUp className="h-3 w-3" /></>
                ) : (
                    <>Read more <ChevronDown className="h-3 w-3" /></>
                )}
            </button>
        </div>
    );
};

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

    const { mutateAsync: sendUserMessage, isPending: isSendingMessage } = useSendMessage();
    const { mutateAsync: saveGeneratedCode } = useSaveGeneratedCode();

    // Auto scroll to bottom when messages change
    useEffect(() => {
        requestAnimationFrame(() => {
            const viewport = scrollRef.current?.querySelector<HTMLDivElement>('[data-slot="scroll-area-viewport"]');
            if (viewport) {
                viewport.scrollTop = viewport.scrollHeight;
            }
        });
    }, [messages, streamingContent]);

    // Auto-trigger AI generation for unanswered user messages (e.g., after home chat redirect)
    const hasTriggeredAutoGen = useRef(false);
    const hasLoadedExistingCode = useRef(false);
    
    useEffect(() => {
        if (
            messages &&
            messages.length > 0 &&
            activeConversationId &&
            !isGenerating
        ) {
            // First, check if there's already generated code in messages
            if (!hasLoadedExistingCode.current && !currentCode) {
                const assistantMsg = messages.find(m => m.role === "assistant" && m.codeBlocks?.length > 0);
                if (assistantMsg?.codeBlocks?.[0]?.code) {
                    hasLoadedExistingCode.current = true;
                    onCodeUpdate(assistantMsg.codeBlocks[0].code);
                    return; // Don't auto-generate if we found existing code
                }
            }

            // Then, check if we need to auto-generate (no assistant reply yet)
            if (!hasTriggeredAutoGen.current) {
                const lastMsg = messages[messages.length - 1];
                if (lastMsg.role === "user" && !messages.some(m => m.role === "assistant")) {
                    hasTriggeredAutoGen.current = true;
                    generateAIResponse(lastMsg.content);
                }
            }
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [messages, activeConversationId, isGenerating, currentCode]);

    const generateAIResponse = useCallback(async (prompt: string) => {
        if (!activeConversationId) return;

        setIsGenerating(true);
        setStreamingContent("");
        onStreamingChange(true);

        try {
            // Stream AI response in real-time for live preview
            const response = await fetch("/api/generate", {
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
            const UPDATE_INTERVAL = 150;

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;

                const chunk = decoder.decode(value, { stream: true });
                fullText += chunk;
                setStreamingContent(fullText);

                const now = Date.now();
                if (now - lastUpdateTime >= UPDATE_INTERVAL) {
                    onCodeUpdate(fullText);
                    lastUpdateTime = now;
                }
            }

            // Final update with complete code
            onCodeUpdate(fullText);

            // Save to DB via Inngest background job (reliable, with retries)
            await saveGeneratedCode({
                conversationId: activeConversationId,
                projectId,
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
    }, [activeConversationId, currentCode, projectId, saveGeneratedCode, onCodeUpdate, onStreamingChange]);

    const handleSubmit = useCallback(async (e: React.FormEvent) => {
        e.preventDefault();
        const trimmed = message.trim();
        if (!trimmed || !activeConversationId || isGenerating) return;

        setMessage("");

        try {
            // 1. Save user message
            await sendUserMessage({
                conversationId: activeConversationId,
                content: trimmed,
            });

            // 2. Generate AI response with streaming
            await generateAIResponse(trimmed);
        } catch (error) {
            console.error("Error:", error);
        }
    }, [message, activeConversationId, isGenerating, sendUserMessage, generateAIResponse]);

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
            <ScrollArea className="min-h-0 flex-1" ref={scrollRef}>
                <div className="space-y-4 p-4">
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
                                    className={`min-w-0 max-w-[80%] rounded-lg px-3 py-2 text-sm ${
                                        msg.role === "user"
                                            ? "bg-primary text-primary-foreground"
                                            : "bg-muted"
                                    }`}
                                >
                                    <MessageContent content={msg.content} role={msg.role} />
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
                        disabled={isGenerating || isSendingMessage}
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
                        disabled={!message.trim() || isGenerating || isSendingMessage}
                    >
                        {isGenerating || isSendingMessage ? (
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
