"use client";

import { useState, useCallback, useEffect } from "react";
import { EditorChat } from "./editor-chat";
import { PreviewPanel } from "./preview-panel";
import { useTRPC } from "@/trpc/client";
import { useQuery } from "@tanstack/react-query";
import { useSuspenseProjectById } from "../hook/use-project-by-id";

interface ProjectsByIdViewProps {
    projectId: string;
}

export const ProjectsByIdView = ({ projectId }: ProjectsByIdViewProps) => {
    const [isPublished, setIsPublished] = useState(false);
    const [isChatOpen, setIsChatOpen] = useState(true);
    const [generatedCode, setGeneratedCode] = useState<string | null>(null);
    const [isStreaming, setIsStreaming] = useState(false);
    
    const trpc = useTRPC();

    // Load project info
    const { data: project } = useSuspenseProjectById();

    // Load existing generated code from DB
    const { data: savedCode } = useQuery(
        trpc.projects.getGeneratedCode.queryOptions({ projectId })
    );

    // Sync saved code with state (only when not streaming)
    useEffect(() => {
        if (savedCode && !generatedCode && !isStreaming) {
            setGeneratedCode(savedCode);
        }
    }, [savedCode, generatedCode, isStreaming]);

    const projectUrl = `http://localhost:3000/preview/${projectId}`;
    const projectName = project?.name ?? "Loading...";

    const handlePublish = () => {
        setIsPublished(true);
    };

    const handleUnpublish = () => {
        setIsPublished(false);
    };

    const handleCodeUpdate = useCallback((code: string) => {
        setGeneratedCode(code);
    }, []);

    const handleStreamingChange = useCallback((streaming: boolean) => {
        setIsStreaming(streaming);
    }, []);

    return (
        <div className="flex h-screen overflow-hidden bg-background">
            {/* Left Panel: Chat */}
            {isChatOpen && (
                <div className="h-full w-80 shrink-0 overflow-hidden border-r lg:w-96">
                    <EditorChat 
                        projectId={projectId}
                        currentCode={generatedCode}
                        onCodeUpdate={handleCodeUpdate}
                        onStreamingChange={handleStreamingChange}
                    />
                </div>
            )}

            {/* Right Panel: Preview (header is inside) */}
            <div className="flex flex-1 flex-col overflow-hidden">
                <PreviewPanel
                    projectId={projectId}
                    projectUrl={projectUrl}
                    isPublished={isPublished}
                    onPublish={handlePublish}
                    onUnpublish={handleUnpublish}
                    generatedCode={generatedCode}
                    isStreaming={isStreaming}
                    projectName={projectName}
                    isChatOpen={isChatOpen}
                    onToggleChat={() => setIsChatOpen(!isChatOpen)}
                />
            </div>
        </div>
    );
};
