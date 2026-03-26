"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { SendHorizontal, Sparkles, User } from "lucide-react";

interface Message {
    id: string;
    role: "user" | "assistant";
    content: string;
    timestamp: Date;
}

interface EditorChatProps {
    projectId: string;
}

export const EditorChat = ({ projectId: _projectId }: EditorChatProps) => {
    const [message, setMessage] = useState("");
    const [messages, setMessages] = useState<Message[]>([
        {
            id: "1",
            role: "assistant",
            content: "Hello! I'm ready to help you build your project. What changes would you like to make?",
            timestamp: new Date(),
        },
    ]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!message.trim()) return;

        const newMessage: Message = {
            id: Date.now().toString(),
            role: "user",
            content: message,
            timestamp: new Date(),
        };

        setMessages((prev) => [...prev, newMessage]);
        setMessage("");

        // Simulate AI response
        setTimeout(() => {
            const aiResponse: Message = {
                id: (Date.now() + 1).toString(),
                role: "assistant",
                content: "I'll help you with that! Let me generate the code for you...",
                timestamp: new Date(),
            };
            setMessages((prev) => [...prev, aiResponse]);
        }, 1000);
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
            <ScrollArea className="flex-1 p-4">
                <div className="space-y-4">
                    {messages.map((msg) => (
                        <div
                            key={msg.id}
                            className={`flex gap-3 ${
                                msg.role === "user" ? "flex-row-reverse" : ""
                            }`}
                        >
                            <Avatar className="h-8 w-8 shrink-0">
                                {msg.role === "assistant" ? (
                                    <>
                                        <AvatarFallback className="bg-primary text-primary-foreground">
                                            <Sparkles className="h-4 w-4" />
                                        </AvatarFallback>
                                    </>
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
                    ))}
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
                        disabled={!message.trim()}
                    >
                        <SendHorizontal className="h-4 w-4" />
                    </Button>
                </form>
            </div>
        </div>
    );
};
