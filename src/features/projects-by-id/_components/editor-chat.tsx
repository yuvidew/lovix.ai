"use client";

import React, { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { SendHorizontal, Sparkles, User, Loader2 } from "lucide-react";
import { useTRPC } from "@/trpc/client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

interface EditorChatProps {
    projectId: string;
    conversationId?: string;
}

export const EditorChat = ({ projectId, conversationId }: EditorChatProps) => {
    const [message, setMessage] = useState("");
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

    // Send message mutation
    const sendMessageMutation = useMutation(
        trpc.projects.sendMessage.mutationOptions({
            onSuccess: () => {
                // Invalidate messages query to refetch
                queryClient.invalidateQueries({ 
                    queryKey: trpc.projects.getMessages.queryKey({ 
                        conversationId: activeConversationId! 
                    }) 
                });
                setMessage("");
            },
        })
    );

    // Auto scroll to bottom when messages change
    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!message.trim() || !activeConversationId || sendMessageMutation.isPending) return;

        sendMessageMutation.mutate({
            conversationId: activeConversationId,
            content: message.trim(),
        });
    };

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
                </div>
            </ScrollArea>

            {/* Input */}
            <div className="border-t p-4">
                <form onSubmit={handleSubmit} className="relative">
                    <Textarea
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Describe what you want to change..."
                        className="min-h-20 resize-none pr-12"
                        disabled={sendMessageMutation.isPending}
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
                        disabled={!message.trim() || sendMessageMutation.isPending}
                    >
                        {sendMessageMutation.isPending ? (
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
